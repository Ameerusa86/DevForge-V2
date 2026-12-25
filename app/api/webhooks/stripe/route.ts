import "server-only";
import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import {
  getStripe,
  getSubscriptionPeriodEnd,
  mapStripeSubscriptionStatus,
} from "@/lib/stripe";
import { sendEnrollmentReceiptEmail } from "@/lib/email";
import {
  createNotification,
  notifyUserEnrolled,
} from "@/lib/notification-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function fulfillCheckoutSession(checkoutSession: Stripe.Checkout.Session) {
  const userId = checkoutSession.metadata?.userId;
  const courseId = checkoutSession.metadata?.courseId;
  const pricingPlanId = checkoutSession.metadata?.pricingPlanId;
  const paymentIntentId =
    typeof checkoutSession.payment_intent === "string"
      ? checkoutSession.payment_intent
      : checkoutSession.payment_intent?.id ?? null;

  // Update or create Payment record as PAID
  const payment = await prisma.payment.upsert({
    where: { providerSessionId: checkoutSession.id },
    update: {
      status: "PAID",
      ...(paymentIntentId ? { providerPaymentIntentId: paymentIntentId } : {}),
    },
    create: {
      userId: userId || "",
      courseId: courseId || null,
      pricingPlanId: pricingPlanId || null,
      provider: "STRIPE",
      providerSessionId: checkoutSession.id,
      providerPaymentIntentId: paymentIntentId,
      amountCents: checkoutSession.amount_total ?? 0,
      currency: checkoutSession.currency ?? "usd",
      status: "PAID",
    },
  });

  if (!userId || !courseId) {
    return;
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    update: {
      source: "PURCHASE",
      paymentId: payment.id,
    },
    create: {
      userId,
      courseId,
      progress: 0,
      source: "PURCHASE",
      paymentId: payment.id,
    },
    include: {
      course: {
        select: {
          title: true,
          slug: true,
          contentType: true,
          price: true,
          instructorId: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  // Best-effort notifications & receipt email (do not fail webhook on email error)
  try {
    await notifyUserEnrolled(
      userId,
      enrollment.course.title,
      enrollment.course.contentType,
      enrollment.course.slug,
    );
  } catch (err) {
    console.warn("Failed to notify student after payment:", err);
  }

  if (enrollment.user.email) {
    try {
      await sendEnrollmentReceiptEmail(
        { email: enrollment.user.email, name: enrollment.user.name },
        {
          title: enrollment.course.title,
          price: (checkoutSession.amount_total ?? 0) / 100 || Number(enrollment.course.price),
          slug: enrollment.course.slug,
          contentType: enrollment.course.contentType,
        },
      );
    } catch (err) {
      console.warn("Failed to send paid enrollment receipt email:", err);
    }
  }

  try {
    const amountDisplay = ((checkoutSession.amount_total ?? 0) / 100).toFixed(2);
    await createNotification(enrollment.course.instructorId, {
      title: "New Paid Enrollment",
      message: `${enrollment.user.name} purchased "${enrollment.course.title}" ($${amountDisplay})`,
      type: "COURSE_ENROLLED",
      actionUrl: "/admin/enrollments",
    });
  } catch (err) {
    console.warn("Failed to notify instructor after payment:", err);
  }
}

async function syncSubscription(sub: Stripe.Subscription) {
  let userId = sub.metadata?.userId || null;
  const pricingPlanId = sub.metadata?.pricingPlanId || null;

  if (!userId && typeof sub.customer === "string") {
    const user = await prisma.user.findUnique({
      where: { stripeCustomerId: sub.customer },
      select: { id: true },
    });
    userId = user?.id ?? null;
  }

  if (!userId) {
    console.warn(
      `[Stripe Webhook] Could not resolve userId for subscription ${sub.id}`,
    );
    return;
  }

  const priceId = sub.items?.data?.[0]?.price?.id ?? null;
  const currentPeriodEnd = getSubscriptionPeriodEnd(sub);

  await prisma.subscription.upsert({
    where: { providerSubscriptionId: sub.id },
    update: {
      pricingPlanId: pricingPlanId || undefined,
      providerPriceId: priceId,
      status: mapStripeSubscriptionStatus(sub.status),
      currentPeriodEnd,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      canceledAt: sub.canceled_at ? new Date(sub.canceled_at * 1000) : null,
    },
    create: {
      userId,
      pricingPlanId,
      provider: "STRIPE",
      providerSubscriptionId: sub.id,
      providerPriceId: priceId,
      status: mapStripeSubscriptionStatus(sub.status),
      currentPeriodEnd,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      canceledAt: sub.canceled_at ? new Date(sub.canceled_at * 1000) : null,
    },
  });
}

async function handleRefund(charge: Stripe.Charge) {
  const paymentIntentId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : charge.payment_intent?.id;

  if (!paymentIntentId) return;

  const payment = await prisma.payment.findUnique({
    where: { providerPaymentIntentId: paymentIntentId },
    include: {
      course: { select: { title: true, instructorId: true } },
      user: { select: { name: true, role: true } },
    },
  });

  if (!payment) return;

  // Revoke paid enrollment only when fully refunded (and never revoke an ADMIN/owner account)
  const isFullRefund = charge.amount_refunded >= charge.amount;

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "REFUNDED",
        refundedAt: new Date(),
      },
    });

    if (isFullRefund && payment.user.role !== "ADMIN") {
      await tx.enrollment.deleteMany({
        where: {
          paymentId: payment.id,
          source: "PURCHASE",
        },
      });
    }
  });

  if (payment.course?.instructorId) {
    try {
      await createNotification(payment.course.instructorId, {
        title: "Payment Refunded",
        message: `${payment.user.name}'s payment for "${payment.course.title}" was refunded.`,
        type: "ADMIN_ALERT",
        actionUrl: "/admin/enrollments",
      });
    } catch (err) {
      console.warn("Failed to notify instructor about refund:", err);
    }
  }
}

async function handleDispute(dispute: Stripe.Dispute) {
  const paymentIntentId =
    typeof dispute.payment_intent === "string"
      ? dispute.payment_intent
      : dispute.payment_intent?.id;

  if (!paymentIntentId) return;

  const payment = await prisma.payment.findUnique({
    where: { providerPaymentIntentId: paymentIntentId },
    include: {
      course: { select: { title: true, instructorId: true } },
      user: { select: { name: true } },
    },
  });

  if (!payment) return;

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "DISPUTED" },
  });

  if (payment.course?.instructorId) {
    try {
      await createNotification(payment.course.instructorId, {
        title: "Payment Disputed",
        message: `A dispute was opened for ${payment.user.name}'s purchase of "${payment.course.title}".`,
        type: "ADMIN_ALERT",
        actionUrl: "/admin/enrollments",
      });
    } catch (err) {
      console.warn("Failed to notify instructor about dispute:", err);
    }
  }
}

// POST /api/webhooks/stripe
export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    console.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET is not configured");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  const rawBody = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      webhookSecret,
    );
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Idempotency check
  const existing = await prisma.webhookEvent.findUnique({
    where: { eventId: event.id },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        // For delayed payment methods (e.g. bank debits), wait for async_payment_succeeded
        if (session.payment_status === "paid" || session.mode === "subscription") {
          await fulfillCheckoutSession(session);
        }
        break;
      }
      case "checkout.session.async_payment_succeeded": {
        await fulfillCheckoutSession(event.data.object as Stripe.Checkout.Session);
        break;
      }
      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        await prisma.payment.updateMany({
          where: { providerSessionId: session.id, status: "PENDING" },
          data: { status: "FAILED" },
        });
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      }
      case "charge.refunded": {
        await handleRefund(event.data.object as Stripe.Charge);
        break;
      }
      case "charge.dispute.created": {
        await handleDispute(event.data.object as Stripe.Dispute);
        break;
      }
      default:
        break;
    }

    await prisma.webhookEvent.create({
      data: {
        provider: "STRIPE",
        eventId: event.id,
        type: event.type,
      },
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error(`[Stripe Webhook] Error processing ${event.type}:`, err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
