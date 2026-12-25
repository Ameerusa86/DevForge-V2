"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  DollarSign,
  Loader2,
  RefreshCcw,
  Users,
} from "lucide-react";

interface PaymentRow {
  id: string;
  amountCents: number;
  currency: string;
  status: string;
  provider: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
  course: { id: string; title: string; slug: string; contentType: string } | null;
  pricingPlan: { id: string; name: string; billingPeriod: string } | null;
}

interface Summary {
  grossRevenueCents: number;
  paidCount: number;
  refundedCents: number;
  refundedCount: number;
  activeSubscriptions: number;
}

const statusClasses: Record<string, string> = {
  PAID: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  FAILED: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  REFUNDED: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
  DISPUTED: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

function formatMoney(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

export default function AdminOrdersPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/payments", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load payments");
      }
      setSummary(data.summary);
      setPayments(data.payments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPayments();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders &amp; Revenue</h1>
          <p className="text-sm text-muted-foreground">
            Track Stripe course purchases, plan subscriptions, and refunds.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadPayments()}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold hover:border-[#ff6636]/50 transition-colors"
        >
          <RefreshCcw className="size-3.5" />
          Refresh
        </button>
      </div>

      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Gross Revenue</span>
              <DollarSign className="size-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">
              {formatMoney(summary.grossRevenueCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.paidCount} paid order{summary.paidCount === 1 ? "" : "s"}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Active Subscriptions</span>
              <Users className="size-4 text-[#ff6636]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">
              {summary.activeSubscriptions}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Active &amp; trialing members
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Refunded</span>
              <RefreshCcw className="size-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">
              {formatMoney(summary.refundedCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.refundedCount} refund{summary.refundedCount === 1 ? "" : "s"}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Net Revenue</span>
              <CreditCard className="size-4 text-sky-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">
              {formatMoney(summary.grossRevenueCents - summary.refundedCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Before Stripe processing fees
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground gap-2 text-sm">
            <Loader2 className="size-4 animate-spin" />
            Loading payments...
          </div>
        ) : error ? (
          <div className="py-12 px-6 text-center text-sm text-destructive">
            {error}
          </div>
        ) : payments.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <CreditCard className="size-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm font-semibold">No payments yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Once students buy a course or plan via Stripe Checkout, orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Item</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">
                        {payment.user.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.user.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {payment.course?.title ||
                          payment.pricingPlan?.name ||
                          "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.course
                          ? payment.course.contentType === "PROJECT_TUTORIAL"
                            ? "Project Tutorial"
                            : "Course"
                          : payment.pricingPlan?.billingPeriod || "Plan"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {formatMoney(payment.amountCents, payment.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusClasses[payment.status] || ""}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(payment.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
