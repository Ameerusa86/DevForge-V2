import "server-only";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET /api/admin/payments - List recent payments & revenue summary for admins
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (currentUser?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [payments, paidAggregate, refundedAggregate, activeSubscriptions] =
      await Promise.all([
        prisma.payment.findMany({
          include: {
            user: { select: { id: true, name: true, email: true } },
            course: { select: { id: true, title: true, slug: true, contentType: true } },
            pricingPlan: { select: { id: true, name: true, billingPeriod: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
        prisma.payment.aggregate({
          where: { status: "PAID" },
          _sum: { amountCents: true },
          _count: true,
        }),
        prisma.payment.aggregate({
          where: { status: "REFUNDED" },
          _sum: { amountCents: true },
          _count: true,
        }),
        prisma.subscription.count({
          where: { status: { in: ["ACTIVE", "TRIALING"] } },
        }),
      ]);

    return NextResponse.json({
      summary: {
        grossRevenueCents: paidAggregate._sum.amountCents ?? 0,
        paidCount: paidAggregate._count,
        refundedCents: refundedAggregate._sum.amountCents ?? 0,
        refundedCount: refundedAggregate._count,
        activeSubscriptions,
      },
      payments,
    });
  } catch (error) {
    console.error("Error fetching admin payments:", error);
    return NextResponse.json(
      { error: "Failed to fetch payments" },
      { status: 500 },
    );
  }
}
