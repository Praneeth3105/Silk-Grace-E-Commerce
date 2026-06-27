import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOrder } from "@/lib/orders.functions";
import { formatINR } from "@/lib/products";
import { CheckCircle2, Circle, Package, Truck, Home } from "lucide-react";

export const Route = createFileRoute("/_authenticated/orders/$id")({
  head: () => ({ meta: [{ title: "Order Details — Maaya" }] }),
  component: OrderDetail,
});

const steps = [
  { key: "pending", label: "Order placed", icon: CheckCircle2 },
  { key: "paid", label: "Payment confirmed", icon: CheckCircle2 },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
] as const;
const order: string[] = ["pending", "paid", "shipped", "delivered"];

function OrderDetail() {
  const { id } = Route.useParams();
  const fn = useServerFn(getOrder);
  const { data, isLoading, error } = useQuery({ queryKey: ["order", id], queryFn: () => fn({ data: { id } }) });

  if (isLoading) return <div className="mx-auto max-w-3xl px-6 py-20 text-center text-sm text-muted-foreground">Loading order…</div>;
  if (error || !data) return (
    <div className="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1 className="font-display text-2xl">Order not found</h1>
      <Link to="/orders" className="mt-4 inline-block text-sm underline">Back to my orders</Link>
    </div>
  );

  const o = data.order;
  const currentIdx = order.indexOf(o.status);
  const cancelled = o.status === "cancelled" || o.status === "failed";

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 md:px-8">
      <Link to="/orders" className="text-xs text-muted-foreground underline">← My orders</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">Order {o.order_number}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Placed on {new Date(o.created_at).toLocaleString("en-IN")}</p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Total paid</div>
          <div className="font-display text-3xl">{formatINR(Number(o.total))}</div>
        </div>
      </div>

      {/* Tracker */}
      <section className="mt-8 rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl">Tracking</h2>
        {cancelled ? (
          <p className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">This order was {o.status}.</p>
        ) : (
          <ol className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {steps.map((s, i) => {
              const reached = i <= currentIdx;
              const Icon = reached ? s.icon : Circle;
              return (
                <li key={s.key} className="text-center">
                  <div className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full ${reached ? "bg-[var(--gold)] text-ink" : "bg-secondary text-muted-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className={`mt-2 text-xs font-medium ${reached ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</div>
                </li>
              );
            })}
          </ol>
        )}
        {o.tracking_number && (
          <div className="mt-6 rounded-md bg-secondary/60 p-4 text-sm">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Tracking number</div>
            <div className="mt-1 font-mono">{o.tracking_number}</div>
            {o.carrier && <div className="mt-1 text-xs text-muted-foreground">Carrier · {o.carrier}</div>}
          </div>
        )}
      </section>

      {/* Items */}
      <section className="mt-6 rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl">Items</h2>
        <ul className="mt-4 divide-y divide-border">
          {data.items.map((i: any) => (
            <li key={i.id} className="flex items-center gap-4 py-3">
              {i.product_image && <img src={i.product_image} alt={i.product_name} className="h-16 w-12 rounded object-cover" />}
              <div className="flex-1">
                <p className="font-medium">{i.product_name}</p>
                <p className="text-xs text-muted-foreground">Qty {i.quantity} · {formatINR(Number(i.unit_price))} each</p>
              </div>
              <div className="font-semibold">{formatINR(Number(i.unit_price) * i.quantity)}</div>
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 text-sm">
          <Row label="Subtotal" value={formatINR(Number(o.subtotal))} />
          <Row label="Shipping" value={Number(o.shipping) === 0 ? "Free" : formatINR(Number(o.shipping))} />
          <Row label="GST" value={formatINR(Number(o.gst))} />
          <div className="shimmer-divider my-3" />
          <Row label="Total" value={formatINR(Number(o.total))} bold />
        </div>
      </section>

      {/* Shipping */}
      <section className="mt-6 rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-xl">Shipping to</h2>
        <p className="mt-3 text-sm leading-relaxed">
          <span className="font-medium">{o.customer_name}</span><br />
          {o.shipping_address}<br />
          {o.shipping_city}, {o.shipping_state} {o.shipping_pincode}<br />
          {o.customer_phone} · {o.customer_email}
        </p>
        <p className="mt-4 text-xs text-muted-foreground">Payment via {o.gateway?.toUpperCase()} · <span className="font-mono">{o.payment_id}</span></p>
      </section>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-display text-lg" : ""}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
