import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { getProduct, formatINR } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/site/ProductCard";
import { Heart, Minus, Plus, ShoppingBag, Truck, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$id")({
  head: ({ params }) => {
    const p = getProduct(params.id);
    return {
      meta: [
        { title: `${p?.name ?? "Saree"} — Maaya` },
        { name: "description", content: p?.description ?? "Premium handwoven saree from Maaya." },
        { property: "og:title", content: `${p?.name ?? "Saree"} — Maaya` },
        { property: "og:image", content: p?.image },
        { property: "og:url", content: `/product/${params.id}` },
      ],
      links: [{ rel: "canonical", href: `/product/${params.id}` }],
    };
  },
  component: ProductPage,
  notFoundComponent: () => <div className="p-20 text-center">Saree not found.</div>,
});

function ProductPage() {
  const { id } = useParams({ from: "/product/$id" });
  const { products, getProduct: getCatalog } = useCatalog();
  const product = getCatalog(id) ?? getProduct(id);
  const { addToCart, toggleWishlist, isWished } = useCart();
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [eta, setEta] = useState<string | null>(null);
  const [zoom, setZoom] = useState({ x: 50, y: 50, on: false });

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl p-20 text-center">
        <h1 className="font-display text-3xl">Saree not found</h1>
        <Link to="/shop" className="mt-6 inline-block underline">Back to shop</Link>
      </div>
    );
  }

  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const related = products.filter(p => p.id !== product.id).slice(0, 4);

  const checkPin = () => {
    if (!/^\d{6}$/.test(pincode)) { toast("Enter a valid 6-digit pincode"); return; }
    const d = new Date();
    d.setDate(d.getDate() + 5);
    setEta(d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
  };

  return (
    <article className="mx-auto max-w-7xl px-6 py-10 md:px-8">
      <nav className="mb-6 text-xs text-muted-foreground">
        <Link to="/">Home</Link> · <Link to="/shop">Shop</Link> · <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div
            className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, on: true });
            }}
            onMouseLeave={() => setZoom(z => ({ ...z, on: false }))}
          >
            <img
              src={product.image}
              alt={product.name}
              width={900}
              height={1200}
              className="h-full w-full object-cover transition-transform duration-300"
              style={zoom.on ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-ink/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream">
                {product.badge}
              </span>
            )}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[product.image, product.image, product.image, product.image].map((src, i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-md border border-border bg-muted">
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{product.category}</span>
          <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="text-[var(--gold)] tracking-[0.2em]">{"★".repeat(Math.round(product.rating))}</span>
            <span className="text-muted-foreground">{product.rating} · {product.reviews} reviews</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl">{formatINR(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatINR(product.mrp)}</span>
                <span className="rounded-full bg-[var(--gold)]/15 px-2 py-0.5 text-xs font-semibold text-[var(--gold)]">{off}% off</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes. Free shipping.</p>

          <p className="mt-6 leading-relaxed text-foreground/80">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Fabric</dt><dd className="mt-1">{product.fabric}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Colour</dt><dd className="mt-1">{product.color}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">SKU</dt><dd className="mt-1">{product.sku}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Blouse piece</dt><dd className="mt-1">Included (unstitched)</dd></div>
          </dl>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center rounded-full border border-border">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="p-3" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center text-sm font-medium">{qty}</span>
              <button onClick={() => setQty(q => q + 1)} className="p-3" aria-label="Increase"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={() => { addToCart(product.id, qty); toast("Added to bag"); }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)]"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Bag
            </button>
            <button
              onClick={() => { toggleWishlist(product.id); toast(isWished(product.id) ? "Removed from wishlist" : "Added to wishlist"); }}
              aria-label="Wishlist"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-ink"
            >
              <Heart className={`h-4 w-4 ${isWished(product.id) ? "fill-current text-rose-600" : ""}`} />
            </button>
          </div>

          {/* Pincode */}
          <div className="mt-8 rounded-md border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-sm font-medium"><Truck className="h-4 w-4 text-[var(--gold)]" /> Delivery & shipping</div>
            <div className="mt-3 flex gap-2">
              <input
                value={pincode}
                onChange={e => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter pincode"
                className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm focus:border-[var(--gold)] focus:outline-none"
              />
              <button onClick={checkPin} className="rounded-full bg-ink px-5 text-xs font-semibold uppercase tracking-wider text-cream">Check</button>
            </div>
            {eta && <p className="mt-3 text-sm text-foreground/80">Estimated delivery by <span className="font-semibold">{eta}</span></p>}
          </div>

          {/* Care */}
          <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
            <Perk icon={<Truck className="h-4 w-4" />} label="Free shipping" />
            <Perk icon={<RefreshCw className="h-4 w-4" />} label="7-day returns" />
            <Perk icon={<ShieldCheck className="h-4 w-4" />} label="Authenticity assured" />
          </div>

          <details className="mt-6 border-t border-border pt-4">
            <summary className="cursor-pointer text-sm font-medium">Care instructions</summary>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-foreground/80">
              {product.care.map(c => <li key={c}>{c}</li>)}
            </ul>
          </details>
        </div>
      </div>

      {/* Related */}
      <section className="mt-24">
        <h2 className="font-display text-3xl md:text-4xl">You may also love</h2>
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {related.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </article>
  );
}

function Perk({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-md border border-border p-3 text-center">
      <span className="text-[var(--gold)]">{icon}</span>
      <span className="text-[11px] text-foreground/80">{label}</span>
    </div>
  );
}
