import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Maaya" },
      { name: "description", content: "Reach the Maaya atelier for orders, custom requests and customer care." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20 md:px-8">
      <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Reach the atelier</span>
      <h1 className="mt-2 font-display text-5xl">Let's talk drapes.</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Questions on sizing, custom orders, or styling? We're a small team — and we read every message.</p>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={(e) => { e.preventDefault(); toast("Thank you. We'll be in touch shortly."); (e.target as HTMLFormElement).reset(); }}
          className="space-y-5"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Your name" name="name" />
            <Field label="Email" type="email" name="email" />
          </div>
          <Field label="Subject" name="subject" />
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Message</label>
            <textarea required rows={6} className="mt-2 w-full rounded-md border border-border bg-card p-4 text-sm focus:border-[var(--gold)] focus:outline-none" />
          </div>
          <button className="rounded-full bg-ink px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)]">
            Send message
          </button>
        </form>

        <aside className="space-y-6 rounded-md gold-border bg-card p-7 h-fit">
          <Info icon={<MapPin className="h-4 w-4" />} title="Atelier" lines={["12, Linking Road,", "Bandra West, Mumbai 400050"]} />
          <Info icon={<Phone className="h-4 w-4" />} title="Phone" lines={["+91 99999 99999", "Mon–Sat, 10am–7pm"]} />
          <Info icon={<Mail className="h-4 w-4" />} title="Email" lines={["care@maaya.in"]} />
        </aside>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text" }: { label: string; name: string; type?: string }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</label>
      <input required type={type} name={name} className="mt-2 w-full rounded-md border border-border bg-card px-4 py-3 text-sm focus:border-[var(--gold)] focus:outline-none" />
    </div>
  );
}

function Info({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: string[] }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[var(--gold)]">{icon}</span>
      <div>
        <h3 className="font-display text-base">{title}</h3>
        {lines.map(l => <p key={l} className="text-sm text-muted-foreground">{l}</p>)}
      </div>
    </div>
  );
}
