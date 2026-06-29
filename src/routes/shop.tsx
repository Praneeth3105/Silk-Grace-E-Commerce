import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/site/ProductCard";
import { useCatalog } from "@/lib/catalog";
import { Filter } from "lucide-react";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Sarees — Maaya" },
      { name: "description", content: "Explore our complete collection of silk, cotton, designer and bridal sarees." },
      { property: "og:title", content: "Shop Sarees — Maaya" },
      { property: "og:url", content: "/shop" },
    ],
    links: [{ rel: "canonical", href: "/shop" }],
  }),
  component: Shop,
});

const cats = ["All", "Silk", "Cotton", "Designer", "Wedding"] as const;
const sorts = ["Featured", "Price: Low to High", "Price: High to Low", "Top Rated"] as const;

function Shop() {
  const { products } = useCatalog();
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const [sort, setSort] = useState<(typeof sorts)[number]>("Featured");

  const list = useMemo(() => {
    let l = cat === "All" ? products : products.filter(p => p.category === cat);
    if (sort === "Price: Low to High") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "Price: High to Low") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "Top Rated") l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [cat, sort, products]);

  return (
    <>
      <header className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 py-14 md:px-8">
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection</span>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">All Sarees</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">Curated weaves from across India — silk, cotton, designer and bridal.</p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {cats.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-all ${
                  cat === c ? "border-ink bg-ink text-cream" : "border-border bg-card text-foreground/70 hover:border-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium focus:border-[var(--gold)] focus:outline-none"
            >
              {sorts.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
        {list.length === 0 && (
          <p className="py-20 text-center text-muted-foreground">No sarees match your selection.</p>
        )}
      </div>
    </>
  );
}
