import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, LogOut, Menu, Package, Search, ShieldCheck, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { cartCount, wishCount } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user?.email ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <>
      <div className="bg-ink text-cream text-xs tracking-[0.18em] uppercase">
        <div className="overflow-hidden whitespace-nowrap py-2">
          <div className="inline-flex animate-marquee gap-12 px-6">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="inline-flex gap-12">
                <span>✦ Free shipping across India on orders above ₹2,999</span>
                <span>✦ Handpicked weaves from master artisans</span>
                <span>✦ Easy 7-day returns</span>
                <span>✦ Festive Edit — up to 35% off</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-40 transition-all ${scrolled ? "glass shadow-[0_2px_30px_-10px_rgba(0,0,0,0.15)]" : "bg-background"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <button className="md:hidden text-foreground" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold tracking-wide md:text-3xl">Maaya</span>
            <span className="hidden text-[10px] uppercase tracking-[0.3em] text-muted-foreground sm:inline">Heritage Sarees</span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className="text-sm font-medium tracking-wide text-foreground/80 transition-colors hover:text-foreground">
                <span className="relative inline-block after:absolute after:bottom-[-6px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--gold)] after:transition-transform after:duration-300 hover:after:scale-x-100">
                  {l.label}
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button className="hidden text-foreground/70 hover:text-foreground sm:block" aria-label="Search">
              <Search className="h-[18px] w-[18px]" />
            </button>
            <AccountMenu email={email} />
            <Link to="/wishlist" className="relative text-foreground/70 hover:text-foreground" aria-label="Wishlist">
              <Heart className="h-[18px] w-[18px]" />
              {wishCount > 0 && <Badge n={wishCount} />}
            </Link>
            <Link to="/cart" className="relative text-foreground/70 hover:text-foreground" aria-label="Cart">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && <Badge n={cartCount} />}
            </Link>
          </div>
        </div>
        <div className="shimmer-divider" />
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-background p-6 shadow-xl" style={{ animation: "slide-in-right 0.3s ease-out" }}>
            <div className="mb-8 flex items-center justify-between">
              <span className="font-display text-2xl">Maaya</span>
              <button onClick={() => setOpen(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-5">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-base font-medium">{l.label}</Link>
              ))}
              <div className="shimmer-divider my-2" />
              {email ? (
                <>
                  <Link to="/orders" onClick={() => setOpen(false)} className="text-sm">My Orders</Link>
                  <Link to="/admin" onClick={() => setOpen(false)} className="text-sm">Admin</Link>
                </>
              ) : (
                <Link to="/auth" onClick={() => setOpen(false)} className="text-sm">Sign in</Link>
              )}
              <Link to="/wishlist" onClick={() => setOpen(false)} className="text-sm text-muted-foreground">Wishlist</Link>
              <Link to="/cart" onClick={() => setOpen(false)} className="text-sm text-muted-foreground">Cart</Link>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}

function AccountMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!email) {
    return (
      <Link to="/auth" className="text-foreground/70 hover:text-foreground" aria-label="Sign in">
        <User className="h-[18px] w-[18px]" />
      </Link>
    );
  }

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast("Signed out");
    navigate({ to: "/", replace: true });
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} className="text-foreground/70 hover:text-foreground" aria-label="Account">
        <User className="h-[18px] w-[18px]" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-56 rounded-md border border-border bg-background p-2 shadow-[var(--shadow-luxe)]">
          <div className="border-b border-border px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Signed in</div>
            <div className="truncate text-xs">{email}</div>
          </div>
          <MenuLink to="/orders" icon={Package} label="My Orders" onClick={() => setOpen(false)} />
          <MenuLink to="/admin" icon={ShieldCheck} label="Admin" onClick={() => setOpen(false)} />
          <button onClick={signOut} className="mt-1 flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-secondary">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ to, icon: Icon, label, onClick }: { to: string; icon: any; label: string; onClick: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-secondary">
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-semibold text-ink">
      {n}
    </span>
  );
}
