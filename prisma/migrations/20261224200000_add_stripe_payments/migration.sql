-- CreateEnum
DO $$ BEGIN
    CREATE TYPE "EnrollmentSource" AS ENUM ('FREE', 'PURCHASE', 'SUBSCRIPTION', 'OWNER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PaymentProvider" AS ENUM ('STRIPE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'DISPUTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "SubscriptionStatus" AS ENUM ('INCOMPLETE', 'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- AlterTable: user
ALTER TABLE "user"
    ADD COLUMN IF NOT EXISTS "stripeCustomerId" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "user_stripeCustomerId_key" ON "user"("stripeCustomerId");

-- AlterTable: course
ALTER TABLE "course"
    ADD COLUMN IF NOT EXISTS "stripeProductId" TEXT,
    ADD COLUMN IF NOT EXISTS "stripePriceId" TEXT;

-- AlterTable: pricing_plan
ALTER TABLE "pricing_plan"
    ADD COLUMN IF NOT EXISTS "stripePriceId" TEXT;

-- AlterTable: enrollment
ALTER TABLE "enrollment"
    ADD COLUMN IF NOT EXISTS "source" "EnrollmentSource" NOT NULL DEFAULT 'FREE',
    ADD COLUMN IF NOT EXISTS "paymentId" TEXT;

CREATE INDEX IF NOT EXISTS "enrollment_paymentId_idx" ON "enrollment"("paymentId");

-- CreateTable: payment
CREATE TABLE IF NOT EXISTS "payment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT,
    "pricingPlanId" TEXT,
    "provider" "PaymentProvider" NOT NULL DEFAULT 'STRIPE',
    "providerSessionId" TEXT NOT NULL,
    "providerPaymentIntentId" TEXT,
    "amountCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "payment_providerSessionId_key" ON "payment"("providerSessionId");
CREATE UNIQUE INDEX IF NOT EXISTS "payment_providerPaymentIntentId_key" ON "payment"("providerPaymentIntentId");
CREATE INDEX IF NOT EXISTS "payment_userId_idx" ON "payment"("userId");
CREATE INDEX IF NOT EXISTS "payment_courseId_idx" ON "payment"("courseId");
CREATE INDEX IF NOT EXISTS "payment_pricingPlanId_idx" ON "payment"("pricingPlanId");
CREATE INDEX IF NOT EXISTS "payment_status_idx" ON "payment"("status");
CREATE INDEX IF NOT EXISTS "payment_createdAt_idx" ON "payment"("createdAt");

-- CreateTable: subscription
CREATE TABLE IF NOT EXISTS "subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pricingPlanId" TEXT,
    "provider" "PaymentProvider" NOT NULL DEFAULT 'STRIPE',
    "providerSubscriptionId" TEXT NOT NULL,
    "providerPriceId" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'INCOMPLETE',
    "currentPeriodEnd" TIMESTAMP(3),
    "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
    "canceledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscription_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "subscription_providerSubscriptionId_key" ON "subscription"("providerSubscriptionId");
CREATE INDEX IF NOT EXISTS "subscription_userId_idx" ON "subscription"("userId");
CREATE INDEX IF NOT EXISTS "subscription_pricingPlanId_idx" ON "subscription"("pricingPlanId");
CREATE INDEX IF NOT EXISTS "subscription_status_idx" ON "subscription"("status");

-- CreateTable: webhook_event
CREATE TABLE IF NOT EXISTS "webhook_event" (
    "id" TEXT NOT NULL,
    "provider" "PaymentProvider" NOT NULL DEFAULT 'STRIPE',
    "eventId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "webhook_event_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "webhook_event_eventId_key" ON "webhook_event"("eventId");
CREATE INDEX IF NOT EXISTS "webhook_event_type_idx" ON "webhook_event"("type");
CREATE INDEX IF NOT EXISTS "webhook_event_processedAt_idx" ON "webhook_event"("processedAt");

-- AddForeignKey constraints (idempotent)
DO $$ BEGIN
    ALTER TABLE "enrollment"
        ADD CONSTRAINT "enrollment_paymentId_fkey"
        FOREIGN KEY ("paymentId") REFERENCES "payment"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "payment"
        ADD CONSTRAINT "payment_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "user"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "payment"
        ADD CONSTRAINT "payment_courseId_fkey"
        FOREIGN KEY ("courseId") REFERENCES "course"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "payment"
        ADD CONSTRAINT "payment_pricingPlanId_fkey"
        FOREIGN KEY ("pricingPlanId") REFERENCES "pricing_plan"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "subscription"
        ADD CONSTRAINT "subscription_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "user"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "subscription"
        ADD CONSTRAINT "subscription_pricingPlanId_fkey"
        FOREIGN KEY ("pricingPlanId") REFERENCES "pricing_plan"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
