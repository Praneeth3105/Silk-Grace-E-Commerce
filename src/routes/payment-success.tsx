import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Package, Mail } from "lucide-react";
import { formatINR } from "@/lib/products";

type Search = { orderId?: string; paymentId?: string; gateway?: string; amount?: number };

export const Route = createFileRoute("/payment-success")({
  head: () => ({ meta: [{ title: "Payment Successful — Maaya" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    orderId: s.orderId as string | undefined,
    paymentId: s.paymentId as string | undefined,
    gateway: s.gateway as string | undefined,
    amount: s.amount ? Number(s.amount) : undefined,
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const { orderId, paymentId, gateway, amount } = Route.useSearch();
  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--gold)]/15">
        <CheckCircle2 className="h-12 w-12 text-[var(--gold)]" />
      </div>
      <h1 className="mt-6 font-display text-4xl md:text-5xl">Thank you for your order</h1>
      <p className="mt-3 text-muted-foreground">Your weave is being lovingly prepared for dispatch.</p>

      <div className="mt-10 rounded-md border border-border bg-card p-6 text-left">
        <div className="grid gap-4 sm:grid-cols-2">
          <Info label="Order ID" value={orderId || "—"} />
          <Info label="Payment ID" value={paymentId || "—"} />
          <Info label="Gateway" value={(gateway || "—").toUpperCase()} />
          <Info label="Amount Paid" value={amount ? formatINR(amount) : "—"} />
        </div>
        <div className="my-5 shimmer-divider" />
        <div className="space-y-3 text-sm text-muted-foreground">
          <p className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 text-[var(--gold)]" /> A confirmation email is on its way to your inbox.</p>
          <p className="flex items-start gap-2"><Package className="mt-0.5 h-4 w-4 text-[var(--gold)]" /> Expected delivery in 5–7 business days.</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {orderId && /^[0-9a-f-]{36}$/i.test(orderId) ? (
          <Link to="/orders/$id" params={{ id: orderId }} className="rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">Track this order</Link>
        ) : (
          <Link to="/orders" className="rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">My orders</Link>
        )}
        <Link to="/shop" className="rounded-full border border-border px-8 py-3 text-sm font-semibold uppercase tracking-wider">Continue shopping</Link>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-sm">{value}</div>
    </div>
  );
}
