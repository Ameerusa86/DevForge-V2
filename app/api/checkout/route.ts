import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isStripeConfigured } from "@/lib/env";
import {
  getAppBaseUrl,
  getOrCreateStripeCustomer,
  getStripe,
  toStripeCurrency,
} from "@/lib/stripe";
import { hasActiveSubscription, isOwnerOrPrivilegedUser } from "@/lib/access";
import { getItemHref } from "@/lib/content-type";

const checkoutSchema = z
  .object({
    courseId: z.string().min(1).optional(),
    pricingPlanId: z.string().min(1).optional(),
  })
  .refine((data) => Boolean(data.courseId) !== Boolean(data.pricingPlanId), {
    message: "Provide either courseId or pricingPlanId.",
  });

// POST /api/checkout - Create a Stripe Checkout Session (or bypass for owner / free / active subscriber)
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout request" },
        { status: 400 },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        stripeCustomerId: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const baseUrl = getAppBaseUrl();

    // ── Branch A: Single course or project tutorial purchase ─────────────────
    if (parsed.data.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: parsed.data.courseId },
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          contentType: true,
          price: true,
          status: true,
          imageUrl: true,
          instructorId: true,
          stripePriceId: true,
        },
      });

      if (!course || course.status !== "PUBLISHED") {
        return NextResponse.json(
          { error: "Course or project tutorial not found" },
          { status: 404 },
        );
      }

      const itemHref = getItemHref(course.contentType, course.slug);
      const existingEnrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: dbUser.id,
            courseId: course.id,
          },
        },
        select: { id: true },
      });

      if (existingEnrollment) {
        return NextResponse.json({
          bypassed: true,
          alreadyEnrolled: true,
          redirectUrl: itemHref,
        });
      }

      const priceNum = Number(course.price);
      const isFree = !Number.isFinite(priceNum) || priceNum <= 0;
      const isOwner = isOwnerOrPrivilegedUser(dbUser, course.instructorId);
      const hasSub = !isFree && !isOwner ? await hasActiveSubscription(dbUser.id) : false;

      // Owner, free courses, and active subscribers never pay
      if (isOwner || isFree || hasSub) {
        const source = isOwner ? "OWNER" : isFree ? "FREE" : "SUBSCRIPTION";
        await prisma.enrollment.create({
          data: {
            userId: dbUser.id,
            courseId: course.id,
            progress: 0,
            source,
          },
        });

        return NextResponse.json({
          bypassed: true,
          enrolled: true,
          reason: source,
          redirectUrl: itemHref,
        });
      }

      if (!isStripeConfigured()) {
        return NextResponse.json(
          {
            error:
              "Payments are not configured yet. Add STRIPE_SECRET_KEY to your environment.",
          },
          { status: 503 },
        );
      }

      const amountCents = Math.round(priceNum * 100);
      if (amountCents < 50) {
        return NextResponse.json(
          { error: "Course price must be at least $0.50 for card checkout." },
          { status: 400 },
        );
      }

      const stripe = getStripe();
      const customerId = await getOrCreateStripeCustomer(dbUser);
      const itemLabel =
        course.contentType === "PROJECT_TUTORIAL"
          ? "Project Tutorial"
          : "Course";

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        customer: customerId,
        allow_promotion_codes: true,
        line_items: [
          course.stripePriceId
            ? { price: course.stripePriceId, quantity: 1 }
            : {
                price_data: {
                  currency: "usd",
                  unit_amount: amountCents,
                  product_data: {
                    name: course.title,
                    description: `Lifetime access to this CourseForge ${itemLabel}`,
                    metadata: {
                      courseId: course.id,
                      contentType: course.contentType,
                    },
                  },
                },
                quantity: 1,
              },
        ],
        metadata: {
          purchaseType: "COURSE",
          userId: dbUser.id,
          courseId: course.id,
          courseSlug: course.slug,
        },
        payment_intent_data: {
          metadata: {
            purchaseType: "COURSE",
            userId: dbUser.id,
            courseId: course.id,
          },
        },
        success_url: `${baseUrl}${itemHref}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}${itemHref}?checkout=canceled`,
      });

      if (!checkoutSession.url) {
        return NextResponse.json(
          { error: "Failed to create Stripe Checkout session URL" },
          { status: 500 },
        );
      }

      await prisma.payment.create({
        data: {
          userId: dbUser.id,
          courseId: course.id,
          provider: "STRIPE",
          providerSessionId: checkoutSession.id,
          amountCents,
          currency: "usd",
          status: "PENDING",
        },
      });

      return NextResponse.json({ url: checkoutSession.url });
    }

    // ── Branch B: Pricing plan (subscription or one-time bundle) ─────────────
    const plan = await prisma.pricingPlan.findUnique({
      where: { id: parsed.data.pricingPlanId },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        billingPeriod: true,
        currency: true,
        isActive: true,
        stripePriceId: true,
      },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: "Pricing plan not found or inactive" },
        { status: 404 },
      );
    }

    // Owner never needs to pay for any plan
    if (isOwnerOrPrivilegedUser(dbUser)) {
      return NextResponse.json({
        bypassed: true,
        reason: "OWNER",
        message: "Owner account already has full access — no payment required.",
        redirectUrl: "/courses",
      });
    }

    if (plan.price <= 0) {
      return NextResponse.json({
        bypassed: true,
        reason: "FREE",
        redirectUrl: "/courses",
      });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          error:
            "Payments are not configured yet. Add STRIPE_SECRET_KEY to your environment.",
        },
        { status: 503 },
      );
    }

    const currency = toStripeCurrency(plan.currency);
    const amountCents = Math.round(plan.price * 100);
    if (amountCents < 50) {
      return NextResponse.json(
        { error: "Plan price must be at least $0.50 for card checkout." },
        { status: 400 },
      );
    }

    const isSubscription =
      plan.billingPeriod === "monthly" || plan.billingPeriod === "yearly";
    const stripe = getStripe();
    const customerId = await getOrCreateStripeCustomer(dbUser);

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: isSubscription ? "subscription" : "payment",
      customer: customerId,
      allow_promotion_codes: true,
      line_items: [
        plan.stripePriceId
          ? { price: plan.stripePriceId, quantity: 1 }
          : {
              price_data: {
                currency,
                unit_amount: amountCents,
                product_data: {
                  name: `CourseForge ${plan.name}`,
                  description: plan.description || undefined,
                  metadata: {
                    pricingPlanId: plan.id,
                  },
                },
                ...(isSubscription
                  ? {
                      recurring: {
                        interval:
                          plan.billingPeriod === "yearly" ? "year" : "month",
                      },
                    }
                  : {}),
              },
              quantity: 1,
            },
      ],
      metadata: {
        purchaseType: isSubscription ? "SUBSCRIPTION" : "PLAN_ONE_TIME",
        userId: dbUser.id,
        pricingPlanId: plan.id,
      },
      ...(isSubscription
        ? {
            subscription_data: {
              metadata: {
                userId: dbUser.id,
                pricingPlanId: plan.id,
              },
            },
          }
        : {
            payment_intent_data: {
              metadata: {
                purchaseType: "PLAN_ONE_TIME",
                userId: dbUser.id,
                pricingPlanId: plan.id,
              },
            },
          }),
      success_url: `${baseUrl}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing?checkout=canceled`,
    });

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Failed to create Stripe Checkout session URL" },
        { status: 500 },
      );
    }

    await prisma.payment.create({
      data: {
        userId: dbUser.id,
        pricingPlanId: plan.id,
        provider: "STRIPE",
        providerSessionId: checkoutSession.id,
        amountCents,
        currency,
        status: "PENDING",
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to start checkout session",
      },
      { status: 500 },
    );
  }
}
