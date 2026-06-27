import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="shimmer-divider" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4 md:px-8">
        <div>
          <div className="font-display text-3xl">Maaya</div>
          <p className="mt-3 text-sm leading-relaxed text-cream/70">
            Heritage sarees, handpicked from master weavers across India. Crafted slowly, worn proudly.
          </p>
          <div className="mt-6 flex gap-4 text-cream/70">
            <a href="#" aria-label="Instagram" className="hover:text-[var(--gold)]"><Instagram className="h-4 w-4" /></a>
            <a href="#" aria-label="Facebook" className="hover:text-[var(--gold)]"><Facebook className="h-4 w-4" /></a>
            <a href="#" aria-label="YouTube" className="hover:text-[var(--gold)]"><Youtube className="h-4 w-4" /></a>
          </div>
        </div>

        <Column title="Shop">
          <Link to="/shop">All Sarees</Link>
          <Link to="/shop">Silk</Link>
          <Link to="/shop">Wedding</Link>
          <Link to="/shop">Designer</Link>
        </Column>

        <Column title="Help">
          <Link to="/contact">Contact Us</Link>
          <a href="#">Shipping Policy</a>
          <a href="#">Returns & Refunds</a>
          <a href="#">FAQ</a>
        </Column>

        <div>
          <h4 className="font-display text-lg">Join the atelier</h4>
          <p className="mt-2 text-sm text-cream/70">Early access to drops, festive edits and weaver stories.</p>
          <form className="mt-4 flex overflow-hidden rounded-full border border-cream/20 bg-cream/5 focus-within:border-[var(--gold)]">
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="w-full bg-transparent px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:outline-none"
            />
            <button type="submit" className="flex items-center gap-1 bg-[var(--gold)] px-4 text-xs font-semibold uppercase tracking-wider text-ink">
              <Mail className="h-3.5 w-3.5" /> Join
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-cream/10 py-6">
        <p className="text-center text-xs tracking-wider text-cream/50">
          © {new Date().getFullYear()} Maaya Atelier · Crafted with reverence in India
        </p>
      </div>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="font-display text-lg">{title}</h4>
      <div className="mt-4 flex flex-col gap-2 text-sm text-cream/70 [&_a]:transition-colors hover:[&_a]:text-[var(--gold)]">
        {children}
      </div>
    </div>
  );
}
