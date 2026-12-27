import "server-only";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { getStripeEnv } from "@/lib/env";
import type { SubscriptionStatus } from "@/lib/generated/prisma/client";

let stripeInstance: Stripe | undefined;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const { STRIPE_SECRET_KEY } = getStripeEnv();
    stripeInstance = new Stripe(STRIPE_SECRET_KEY, {
      typescript: true,
    });
  }
  return stripeInstance;
}

export function getAppBaseUrl(): string {
  const explicitServerUrl = process.env.BETTER_AUTH_URL?.trim();
  const explicitClientUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim();
  const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const vercelDeploymentUrl = process.env.VERCEL_URL?.trim();

  if (process.env.VERCEL === "1") {
    if (explicitServerUrl && !explicitServerUrl.includes("localhost")) {
      return explicitServerUrl.replace(/\/+$/, "");
    }
    if (explicitClientUrl && !explicitClientUrl.includes("localhost")) {
      return explicitClientUrl.replace(/\/+$/, "");
    }
    if (process.env.VERCEL_ENV === "production") {
      if (vercelProductionUrl) {
        return `https://${vercelProductionUrl}`.replace(/\/+$/, "");
      }
      return "https://courseforge-academy.vercel.app";
    }
    if (vercelDeploymentUrl) {
      return `https://${vercelDeploymentUrl}`.replace(/\/+$/, "");
    }
  }

  return (explicitServerUrl || explicitClientUrl || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

/**
 * Finds or creates a Stripe Customer linked to the authenticated User row.
 */
export async function getOrCreateStripeCustomer(user: {
  id: string;
  email: string;
  name?: string | null;
  stripeCustomerId?: string | null;
}): Promise<string> {
  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { stripeCustomerId: true, email: true, name: true },
  });

  if (dbUser?.stripeCustomerId) {
    return dbUser.stripeCustomerId;
  }

  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email: dbUser?.email || user.email,
    name: dbUser?.name || user.name || undefined,
    metadata: {
      userId: user.id,
    },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export function mapStripeSubscriptionStatus(
  status: Stripe.Subscription.Status,
): SubscriptionStatus {
  switch (status) {
    case "trialing":
      return "TRIALING";
    case "active":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
      return "CANCELED";
    case "unpaid":
      return "UNPAID";
    case "incomplete":
    case "incomplete_expired":
    case "paused":
    default:
      return "INCOMPLETE";
  }
}

export function getSubscriptionPeriodEnd(
  sub: Stripe.Subscription,
): Date | null {
  const itemEnd = sub.items?.data?.[0]?.current_period_end;
  if (typeof itemEnd === "number" && Number.isFinite(itemEnd)) {
    return new Date(itemEnd * 1000);
  }
  const legacyEnd = (sub as unknown as { current_period_end?: number })
    .current_period_end;
  if (typeof legacyEnd === "number" && Number.isFinite(legacyEnd)) {
    return new Date(legacyEnd * 1000);
  }
  return null;
}

export function toStripeCurrency(currency?: string | null): string {
  const cleaned = (currency || "USD").trim().toLowerCase();
  return /^[a-z]{3}$/.test(cleaned) ? cleaned : "usd";
}
