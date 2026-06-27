import { createFileRoute } from "@tanstack/react-router";
import collectionBanner from "@/assets/collection-banner.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Maaya — Heritage Sarees" },
      { name: "description", content: "Maaya is a small atelier curating handwoven sarees from master artisans across India." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-cream">
        <img src={collectionBanner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 to-ink" />
        <div className="relative mx-auto max-w-4xl px-6 py-32 text-center md:px-8">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--gold)]">Our story</span>
          <h1 className="mt-4 font-display text-5xl md:text-6xl">Woven slowly. Worn proudly.</h1>
          <p className="mx-auto mt-6 max-w-2xl text-cream/80">
            Maaya began as a quiet conversation between a weaver in Kanchipuram and a designer in Bombay. Today, it is a small atelier dedicated to preserving India's handloom heritage — one drape at a time.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-16 px-6 py-24 md:grid-cols-2 md:px-8">
        <div>
          <h2 className="font-display text-3xl md:text-4xl">A house built on craft.</h2>
          <p className="mt-4 leading-relaxed text-foreground/80">
            We work directly with weaving clusters in Varanasi, Kanchipuram, Patan and Chanderi. Every saree carries the signature of the artisan who made it — and a story worth keeping.
          </p>
          <p className="mt-4 leading-relaxed text-foreground/80">
            Our edits are small. Our fabrics are honest. Our promise is simple: heirloom-quality drapes you'll wear for decades.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-6">
          {[
            { k: "120+", v: "Master weavers" },
            { k: "9", v: "Heritage clusters" },
            { k: "12k", v: "Happy patrons" },
            { k: "100%", v: "Handloom certified" },
          ].map(s => (
            <li key={s.v} className="rounded-md gold-border bg-card p-6 text-center">
              <div className="font-display text-4xl text-[var(--gold)]">{s.k}</div>
              <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">{s.v}</div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
