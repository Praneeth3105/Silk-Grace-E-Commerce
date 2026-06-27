import { createFileRoute, Link } from "@tanstack/react-router";
import { XCircle, RefreshCw, MessageCircle } from "lucide-react";

type Search = { orderId?: string; gateway?: string; reason?: string };

export const Route = createFileRoute("/payment-failure")({
  head: () => ({ meta: [{ title: "Payment Failed — Maaya" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    orderId: s.orderId as string | undefined,
    gateway: s.gateway as string | undefined,
    reason: s.reason as string | undefined,
  }),
  component: FailurePage,
});

function FailurePage() {
  const { orderId, gateway, reason } = Route.useSearch();
  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
        <XCircle className="h-12 w-12 text-destructive" />
      </div>
      <h1 className="mt-6 font-display text-4xl md:text-5xl">Payment Unsuccessful</h1>
      <p className="mt-3 text-muted-foreground">
        Don't worry — your bag is safe and no amount has been deducted.
      </p>

      <div className="mt-10 rounded-md border border-border bg-card p-6 text-left">
        <div className="grid gap-4 sm:grid-cols-2">
          <Info label="Order ID" value={orderId || "—"} />
          <Info label="Gateway" value={(gateway || "—").toUpperCase()} />
        </div>
        {reason && (
          <>
            <div className="my-5 shimmer-divider" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Reason</div>
              <p className="mt-1 text-sm">{reason}</p>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/checkout" className="inline-flex items-center gap-2 rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">
          <RefreshCw className="h-4 w-4" /> Try again
        </Link>
        <Link to="/contact" className="inline-flex items-center gap-2 rounded-full border border-border px-8 py-3 text-sm font-semibold uppercase tracking-wider">
          <MessageCircle className="h-4 w-4" /> Get help
        </Link>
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
