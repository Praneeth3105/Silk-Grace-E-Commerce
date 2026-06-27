import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR, type Product } from "@/lib/products";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWished } = useCart();
  const wished = isWished(product.id);
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <div className="group">
      <Link to="/product/$id" params={{ id: product.id }} className="block">
        <div className="relative overflow-hidden rounded-md bg-muted">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={900}
            height={1200}
            className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream backdrop-blur">
              {product.badge}
            </span>
          )}
          {off > 0 && (
            <span className="absolute right-3 top-3 rounded-full bg-[var(--gold)] px-2.5 py-1 text-[10px] font-semibold text-ink">
              −{off}%
            </span>
          )}
          <button
            onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); toast(wished ? "Removed from wishlist" : "Added to wishlist"); }}
            aria-label="Wishlist"
            className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full glass text-ink opacity-0 transition-all group-hover:opacity-100"
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-current text-rose-600" : ""}`} />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); addToCart(product.id); toast("Added to bag"); }}
            className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-ink py-2.5 text-xs font-medium uppercase tracking-wider text-cream opacity-0 transition-all group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 sm:hidden md:flex"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Quick Add
          </button>
        </div>
      </Link>
      <div className="mt-4 px-1">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{product.category}</p>
        <Link to="/product/$id" params={{ id: product.id }} className="mt-1 block">
          <h3 className="font-display text-lg leading-snug">{product.name}</h3>
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-semibold">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-xs text-muted-foreground line-through">{formatINR(product.mrp)}</span>
          )}
        </div>
      </div>
    </div>
  );
}
