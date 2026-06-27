import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyOrders } from "@/lib/orders.functions";
import { formatINR } from "@/lib/products";
import { Package } from "lucide-react";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "My Orders — Maaya" }] }),
  component: OrdersPage,
});

const statusTone: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-secondary text-foreground",
  failed: "bg-red-100 text-red-800",
};

function OrdersPage() {
  const fn = useServerFn(listMyOrders);
  const { data, isLoading } = useQuery({ queryKey: ["my", "orders"], queryFn: () => fn() });

  return (
    <div className="mx-auto max-w-5xl px-6 py-14 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">My Orders</h1>
      <p className="mt-2 text-sm text-muted-foreground">Track and manage your past purchases.</p>

      {isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading…</p>
      ) : !data || data.length === 0 ? (
        <div className="mt-16 rounded-lg border border-dashed border-border bg-card p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-2xl">No orders yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your purchases will show up here once you check out.</p>
          <Link to="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-cream">Browse sarees</Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border rounded-lg border border-border bg-card">
          {data.map(o => (
            <li key={o.id}>
              <Link to="/orders/$id" params={{ id: o.id }} className="flex items-center justify-between gap-4 p-5 hover:bg-secondary/40">
                <div>
                  <div className="font-mono text-xs text-muted-foreground">{o.order_number}</div>
                  <div className="mt-1 text-sm">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                  {o.tracking_number && <div className="mt-1 text-xs text-muted-foreground">Tracking: <span className="font-mono">{o.tracking_number}</span>{o.carrier ? ` · ${o.carrier}` : ""}</div>}
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${statusTone[o.status] ?? "bg-secondary"}`}>{o.status}</span>
                  <div className="text-right">
                    <div className="font-display text-lg">{formatINR(Number(o.total))}</div>
                    <div className="text-[11px] text-muted-foreground">View details →</div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
