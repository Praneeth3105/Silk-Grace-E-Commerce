import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero-saree.jpg";
import collectionBanner from "@/assets/collection-banner.jpg";
import { categories } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { useEffect, useState } from "react";
import { ArrowRight, Award, Sparkles, Truck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Maaya — Luxury Sarees, Handwoven for the Modern Muse" },
      { name: "description", content: "Discover handpicked silk, cotton, and designer sarees crafted by master weavers across India." },
      { property: "og:title", content: "Maaya — Luxury Sarees" },
      { property: "og:description", content: "Handpicked silk, cotton & designer sarees." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Categories />
      <FeaturedCollection />
      <BannerPromo />
      <BestSellers />
      <Testimonials />
      <InstagramGrid />
      <Newsletter />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-cream">
      <img
        src={hero}
        alt="Model wearing a black and gold Banarasi silk saree"
        width={1600}
        height={1100}
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/50 to-transparent" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 py-28 md:px-8 md:py-44">
        <span className="rounded-full border border-[var(--gold)]/40 px-4 py-1.5 text-[10px] uppercase tracking-[0.3em] text-[var(--gold)]">
          The Festive Edit · 2026
        </span>
        <h1 className="max-w-2xl font-display text-5xl leading-[1.05] md:text-7xl">
          Drape yourself in <span className="gold-text italic">heritage.</span>
        </h1>
        <p className="max-w-lg text-base text-cream/80 md:text-lg">
          Handpicked Banarasi, Kanjivaram and designer sarees — woven slowly by master artisans, curated for the modern muse.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-7 py-3 text-sm font-semibold tracking-wide text-ink transition-all hover:shadow-[0_20px_50px_-20px_rgba(212,175,55,0.7)]"
          >
            Shop the Collection
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-7 py-3 text-sm font-medium text-cream backdrop-blur transition-colors hover:border-[var(--gold)]"
          >
            Bridal Heritage
          </Link>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = [
    { Icon: Truck, label: "Free shipping above ₹2,999" },
    { Icon: Award, label: "Certified handloom weaves" },
    { Icon: Sparkles, label: "Curated by master artisans" },
    { Icon: Truck, label: "Easy 7-day returns" },
  ];
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-6 md:grid-cols-4 md:px-8">
        {items.map(({ Icon, label }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[var(--gold)]">
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium uppercase tracking-wider text-foreground/80">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Categories() {
  const { products } = useCatalog();
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-8">
      <SectionTitle eyebrow="Shop by craft" title="The Atelier" />
      <div className="mt-12 grid gap-6 md:grid-cols-4">
        {categories.map((c, i) => (
          <Link
            key={c.slug}
            to="/shop"
            className="group relative aspect-[3/4] overflow-hidden rounded-md bg-muted"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <img
              src={products[i].image}
              alt={c.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
              <h3 className="font-display text-2xl">{c.name}</h3>
              <p className="mt-1 text-xs tracking-wide text-cream/80">{c.tagline}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--gold)]">
                Explore <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FeaturedCollection() {
  const { products } = useCatalog();
  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 md:px-8">
      <SectionTitle eyebrow="New arrivals" title="Woven this season" cta={{ label: "View all", to: "/shop" }} />
      <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function BannerPromo() {
  return (
    <section className="relative my-12 overflow-hidden bg-ink text-cream">
      <img src={collectionBanner} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/40" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-8">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--gold)]">Festive Edit</span>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">Up to 35% off our designer drapes</h2>
          <p className="mt-4 max-w-md text-cream/70">A curated edit of chiffon, georgette and silk — limited pieces, made to be remembered.</p>
          <Countdown />
        </div>
        <div className="md:justify-self-end">
          <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-7 py-3 text-sm font-semibold text-ink hover:shadow-[var(--shadow-gold)]">
            Shop the Edit <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Countdown() {
  const target = useState(() => Date.now() + 3 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000)[0];
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const Box = ({ v, l }: { v: number; l: string }) => (
    <div className="flex flex-col items-center rounded-md gold-border bg-cream/5 px-4 py-3 backdrop-blur min-w-[68px]">
      <span className="font-display text-2xl text-[var(--gold)]">{String(v).padStart(2, "0")}</span>
      <span className="mt-1 text-[10px] uppercase tracking-wider text-cream/60">{l}</span>
    </div>
  );
  return (
    <div className="mt-8 flex gap-3">
      <Box v={d} l="Days" /><Box v={h} l="Hours" /><Box v={m} l="Mins" /><Box v={s} l="Secs" />
    </div>
  );
}

function BestSellers() {
  const { products } = useCatalog();
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-8">
      <SectionTitle eyebrow="Loved by you" title="Bestsellers" cta={{ label: "Shop all", to: "/shop" }} />
      <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {products.slice(2, 5).map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function Testimonials() {
  const reviews = [
    { name: "Ananya R.", city: "Bengaluru", text: "The Kanjivaram I bought for my engagement was breathtaking — the weave is impeccable and the colour even richer in person." },
    { name: "Meera S.", city: "Mumbai", text: "Maaya's drapes feel like family heirlooms. Beautifully packaged, with a handwritten note about the weaver." },
    { name: "Priya K.", city: "Delhi", text: "I have ordered three sarees now. The quality, fall, and finish — nothing else compares." },
  ];
  return (
    <section className="bg-secondary/40 py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <SectionTitle eyebrow="Worn with love" title="From our muses" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.map(r => (
            <figure key={r.name} className="rounded-md bg-card p-8 shadow-sm">
              <div className="text-[var(--gold)] tracking-[0.3em]">★★★★★</div>
              <blockquote className="mt-4 font-display text-lg italic leading-snug text-foreground/90">"{r.text}"</blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-semibold">{r.name}</span>
                <span className="text-muted-foreground"> · {r.city}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function InstagramGrid() {
  const { products } = useCatalog();
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-8">
      <SectionTitle eyebrow="@maaya.atelier" title="Follow the journey" />
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-6">
        {products.concat(products).slice(0, 6).map((p, i) => (
          <a key={i} href="#" className="group relative aspect-square overflow-hidden rounded-md">
            <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/40" />
          </a>
        ))}
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center md:px-8">
      <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Atelier Letter</span>
      <h2 className="mt-4 font-display text-4xl md:text-5xl">Stories from the loom, in your inbox.</h2>
      <p className="mt-4 text-muted-foreground">Be the first to receive new drops, weaver stories and private previews.</p>
      <form className="mx-auto mt-8 flex max-w-md overflow-hidden rounded-full border border-border bg-card focus-within:border-[var(--gold)]">
        <input type="email" required placeholder="your@email.com" className="w-full bg-transparent px-5 py-3 text-sm focus:outline-none" />
        <button type="submit" className="bg-ink px-6 text-xs font-semibold uppercase tracking-wider text-cream hover:bg-ink/90">Subscribe</button>
      </form>
    </section>
  );
}

function SectionTitle({ eyebrow, title, cta }: { eyebrow: string; title: string; cta?: { label: string; to: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</span>
        <h2 className="mt-2 font-display text-3xl md:text-4xl">{title}</h2>
      </div>
      {cta && (
        <Link to={cta.to} className="group inline-flex items-center gap-1.5 text-sm font-medium tracking-wide">
          {cta.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
