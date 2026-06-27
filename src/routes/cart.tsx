import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/products";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Maaya" }] }),
  component: CartPage,
});

function CartPage() {
  const { cartItems, updateQty, removeFromCart, subtotal } = useCart();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const shipping = subtotal > 2999 || subtotal === 0 ? 0 : 199;
  const gst = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + shipping + gst;

  const applyCoupon = () => {
    if (coupon.toUpperCase() === "MAAYA10") {
      setDiscount(Math.round(subtotal * 0.1));
      toast("Coupon applied · 10% off");
    } else { toast("Invalid coupon"); }
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="mt-6 font-display text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-muted-foreground">Discover handpicked drapes that deserve a moment.</p>
        <Link to="/shop" className="mt-8 inline-block rounded-full bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-cream">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-14 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Your Bag</h1>
      <p className="mt-2 text-muted-foreground">{cartItems.length} {cartItems.length === 1 ? "item" : "items"}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <ul className="divide-y divide-border">
          {cartItems.map(({ product, qty }) => (
            <li key={product.id} className="flex gap-5 py-6">
              <Link to="/product/$id" params={{ id: product.id }} className="shrink-0">
                <img src={product.image} alt={product.name} className="h-32 w-24 rounded-md object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link to="/product/$id" params={{ id: product.id }} className="font-display text-lg">{product.name}</Link>
                  <p className="text-xs text-muted-foreground">{product.fabric} · {product.color}</p>
                  <p className="mt-2 font-semibold">{formatINR(product.price)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-border">
                    <button onClick={() => updateQty(product.id, qty - 1)} className="p-2"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm">{qty}</span>
                    <button onClick={() => updateQty(product.id, qty + 1)} className="p-2"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => removeFromCart(product.id)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="rounded-md border border-border bg-card p-6 h-fit lg:sticky lg:top-32">
          <h2 className="font-display text-xl">Order Summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <Row label="Subtotal" value={formatINR(subtotal)} />
            {discount > 0 && <Row label="Discount" value={`− ${formatINR(discount)}`} accent />}
            <Row label="Shipping" value={shipping === 0 ? "Free" : formatINR(shipping)} />
            <Row label="GST (5%)" value={formatINR(gst)} />
          </div>
          <div className="mt-5 flex gap-2">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Coupon code"
              className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm focus:border-[var(--gold)] focus:outline-none"
            />
            <button onClick={applyCoupon} className="rounded-full bg-secondary px-4 text-xs font-semibold uppercase tracking-wider">Apply</button>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Try <span className="font-mono">MAAYA10</span> for 10% off.</p>
          <div className="my-5 shimmer-divider" />
          <Row label="Total" value={formatINR(total)} bold />
          <Link to="/checkout" className="mt-6 block w-full rounded-full bg-ink py-3.5 text-center text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)]">
            Checkout
          </Link>
          <Link to="/shop" className="mt-3 block text-center text-xs underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-display text-lg" : ""} ${accent ? "text-[var(--gold)]" : ""}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
