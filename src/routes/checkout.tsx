import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/products";
import { GATEWAYS, startPayment, type GatewayId, type CustomerInfo } from "@/lib/payments";
import { Lock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { createOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Maaya" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, subtotal, clearCart } = useCart();
  const [gateway, setGateway] = useState<GatewayId>("razorpay");
  const [processing, setProcessing] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const createOrderFn = useServerFn(createOrder);
  const [c, setC] = useState<CustomerInfo>({
    name: "", email: "", phone: "", address: "", city: "", state: "", pincode: "",
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      if (data.user?.email) setC(p => ({ ...p, email: data.user!.email! }));
    });
  }, []);

  const shipping = subtotal > 2999 || subtotal === 0 ? 0 : 199;
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + gst;

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-4xl">Nothing to checkout</h1>
        <p className="mt-3 text-muted-foreground">Add a saree to your bag to continue.</p>
        <Link to="/shop" className="mt-8 inline-block rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">Browse shop</Link>
      </div>
    );
  }

  if (signedIn === false) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <Lock className="mx-auto h-10 w-10 text-[var(--gold)]" />
        <h1 className="mt-4 font-display text-3xl">Sign in to checkout</h1>
        <p className="mt-3 text-sm text-muted-foreground">Create an account or sign in to place your order and track delivery.</p>
        <Link to="/auth" search={{ redirect: "/checkout" }} className="mt-6 inline-block rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">
          Sign in to continue
        </Link>
      </div>
    );
  }

  const update = (k: keyof CustomerInfo) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setC(prev => ({ ...prev, [k]: e.target.value }));

  const valid = c.name && /\S+@\S+/.test(c.email) && /^\d{10}$/.test(c.phone) &&
                c.address && c.city && c.state && /^\d{6}$/.test(c.pincode);

  const pay = async () => {
    if (!valid) { toast("Please complete all shipping fields"); return; }
    setProcessing(true);
    const tempId = "MAAYA" + Date.now().toString().slice(-8);
    await startPayment(gateway, {
      amount: total,
      orderId: tempId,
      customer: c,
      onSuccess: async (paymentId) => {
        try {
          const res = await createOrderFn({
            data: {
              subtotal, shipping, gst, total,
              gateway, payment_id: paymentId,
              customer: c,
              items: cartItems.map(({ product, qty }) => ({
                product_id: product.id,
                product_name: product.name,
                product_image: product.image,
                unit_price: product.price,
                quantity: qty,
              })),
            },
          });
          clearCart();
          navigate({ to: "/payment-success", search: { orderId: res.id, paymentId, gateway, amount: total } });
        } catch (e: any) {
          setProcessing(false);
          toast(e?.message ?? "Order could not be saved");
          navigate({ to: "/payment-failure", search: { orderId: tempId, gateway, reason: "Order persistence failed: " + (e?.message ?? "unknown") } });
        }
      },
      onFailure: (reason) => {
        setProcessing(false);
        navigate({ to: "/payment-failure", search: { orderId: tempId, gateway, reason } });
      },
    });
  };


  return (
    <div className="mx-auto max-w-7xl px-6 py-14 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Checkout</h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="h-3.5 w-3.5" /> Secure checkout · 256-bit SSL encryption
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl">Shipping Details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" value={c.name} onChange={update("name")} />
              <Field label="Email" type="email" value={c.email} onChange={update("email")} />
              <Field label="Phone (10-digit)" value={c.phone} onChange={update("phone")} />
              <Field label="Pincode (6-digit)" value={c.pincode} onChange={update("pincode")} />
              <Field label="Address" value={c.address} onChange={update("address")} className="sm:col-span-2" />
              <Field label="City" value={c.city} onChange={update("city")} />
              <Field label="State" value={c.state} onChange={update("state")} />
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Payment Method</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {GATEWAYS.map(g => (
                <label
                  key={g.id}
                  className={`relative cursor-pointer rounded-md border p-4 transition-all ${
                    gateway === g.id ? "border-[var(--gold)] bg-[var(--gold)]/5 shadow-[var(--shadow-luxe)]" : "border-border hover:border-foreground/30"
                  }`}
                >
                  <input
                    type="radio" name="gateway" value={g.id} checked={gateway === g.id}
                    onChange={() => setGateway(g.id)} className="sr-only"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-lg">{g.name}</span>
                        {g.badge && <span className="rounded-full bg-[var(--gold)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink">{g.badge}</span>}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{g.tagline}</p>
                      <p className="mt-2 text-[11px] uppercase tracking-wider text-foreground/60">{g.methods}</p>
                    </div>
                    {gateway === g.id && <CheckCircle2 className="h-5 w-5 text-[var(--gold)]" />}
                  </div>
                </label>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> Razorpay live · others use sandbox flow for demo
            </p>
          </section>
        </div>

        <aside className="rounded-md border border-border bg-card p-6 h-fit lg:sticky lg:top-32">
          <h2 className="font-display text-xl">Order Summary</h2>
          <ul className="mt-4 space-y-3">
            {cartItems.map(({ product, qty }) => (
              <li key={product.id} className="flex gap-3 text-sm">
                <img src={product.image} alt={product.name} className="h-16 w-12 rounded object-cover" />
                <div className="flex-1">
                  <p className="line-clamp-1 font-medium">{product.name}</p>
                  <p className="text-xs text-muted-foreground">Qty {qty}</p>
                </div>
                <span className="font-semibold">{formatINR(product.price * qty)}</span>
              </li>
            ))}
          </ul>
          <div className="my-5 shimmer-divider" />
          <div className="space-y-2 text-sm">
            <Row label="Subtotal" value={formatINR(subtotal)} />
            <Row label="Shipping" value={shipping === 0 ? "Free" : formatINR(shipping)} />
            <Row label="GST (5%)" value={formatINR(gst)} />
          </div>
          <div className="my-5 shimmer-divider" />
          <Row label="Total" value={formatINR(total)} bold />
          <button
            onClick={pay}
            disabled={processing}
            className="mt-6 w-full rounded-full bg-ink py-3.5 text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)] disabled:opacity-60"
          >
            {processing ? "Processing…" : `Pay ${formatINR(total)}`}
          </button>
          <Link to="/cart" className="mt-3 block text-center text-xs underline">Back to bag</Link>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, className = "", ...props }: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <input
        {...props}
        className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm focus:border-[var(--gold)] focus:outline-none"
      />
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-display text-lg" : ""}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
