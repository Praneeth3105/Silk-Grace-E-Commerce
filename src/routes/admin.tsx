import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  BarChart, Bar,
} from "recharts";
import {
  IndianRupee, ShoppingBag, Users, TrendingUp, ArrowUpRight, ArrowDownRight,
  Package, Star,
} from "lucide-react";
import { products, formatINR } from "@/lib/products";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin · Overview — Maaya" }] }),
  component: AdminOverview,
});

// Deterministic mock data so the dashboard feels real but stable.
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function useSalesData() {
  return useMemo(() => {
    const rng = mulberry32(42);
    return months.map((m, i) => {
      const base = 280000 + i * 24000;
      const noise = (rng() - 0.5) * 80000;
      const revenue = Math.max(120000, Math.round(base + noise));
      const orders = Math.round(revenue / (rng() * 800 + 2400));
      return { month: m, revenue, orders };
    });
  }, []);
}

function useCategoryData() {
  return useMemo(() => {
    const map = new Map<string, number>();
    const rng = mulberry32(7);
    for (const p of products) {
      map.set(p.category, (map.get(p.category) ?? 0) + Math.round(20 + rng() * 80));
    }
    return Array.from(map, ([category, sold]) => ({ category, sold }));
  }, []);
}

function AdminOverview() {
  const sales = useSalesData();
  const cats = useCategoryData();

  const totalRevenue = sales.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = sales.reduce((s, d) => s + d.orders, 0);
  const aov = Math.round(totalRevenue / totalOrders);
  const customers = 1284;

  return (
    <div className="min-h-screen bg-secondary/40">
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)]">Admin</p>
            <h1 className="font-display text-3xl md:text-4xl">Overview</h1>
          </div>
          <div className="flex items-center gap-3">
            <select className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium">
              <option>Last 12 months</option>
              <option>Last 90 days</option>
              <option>Last 30 days</option>
            </select>
            <Link to="/" className="text-xs underline text-muted-foreground">Back to site</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-6 py-8 md:px-8">
        {/* KPI grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi icon={IndianRupee} label="Total Revenue" value={formatINR(totalRevenue)} delta={12.4} />
          <Kpi icon={ShoppingBag} label="Orders" value={totalOrders.toLocaleString("en-IN")} delta={8.1} />
          <Kpi icon={TrendingUp} label="Avg. Order Value" value={formatINR(aov)} delta={3.7} />
          <Kpi icon={Users} label="Customers" value={customers.toLocaleString("en-IN")} delta={-1.2} />
        </div>

        {/* Sales chart + category mix */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Revenue Trend" subtitle="Monthly net revenue (INR)" className="lg:col-span-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sales} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
                         tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid #D4AF37", borderRadius: 6, color: "#fff", fontSize: 12 }}
                    formatter={(v: number) => formatINR(v)}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Category Mix" subtitle="Units sold by category">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cats} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#111", border: "1px solid #D4AF37", borderRadius: 6, color: "#fff", fontSize: 12 }} />
                  <Bar dataKey="sold" fill="#111111" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Top products + recent activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Top Products" subtitle="By units sold this month" className="lg:col-span-2">
            <ul className="divide-y divide-border">
              {products.slice(0, 5).map((p, i) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  <span className="w-5 font-display text-lg text-muted-foreground">{i + 1}</span>
                  <img src={p.image} alt={p.name} className="h-14 w-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.fabric} · {p.category}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
                    {p.rating.toFixed(1)}
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatINR(p.price)}</div>
                    <div className="text-[11px] text-muted-foreground">{120 - i * 14} sold</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Recent Activity">
            <ul className="space-y-4 text-sm">
              {activity.map((a, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--gold)]" />
                  <div>
                    <p className="leading-snug">{a.text}</p>
                    <p className="text-[11px] text-muted-foreground">{a.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Inventory snapshot */}
        <Card title="Inventory Snapshot" subtitle={`${products.length} products tracked`}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Package} label="In stock" value="142" tone="ok" />
            <Stat icon={Package} label="Low stock" value="9"  tone="warn" />
            <Stat icon={Package} label="Out of stock" value="3" tone="bad" />
            <Stat icon={Package} label="Drafts" value="6" tone="muted" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, delta }: { icon: any; label: string; value: string; delta: number }) {
  const up = delta >= 0;
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-[var(--gold)]" />
      </div>
      <div className="mt-3 font-display text-3xl">{value}</div>
      <div className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${up ? "text-emerald-600" : "text-destructive"}`}>
        {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {Math.abs(delta).toFixed(1)}% <span className="text-muted-foreground font-normal">vs last period</span>
      </div>
    </div>
  );
}

function Card({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-border bg-background p-5 ${className}`}>
      <header className="mb-4">
        <h2 className="font-display text-lg">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </header>
      {children}
    </section>
  );
}

function Stat({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: "ok" | "warn" | "bad" | "muted" }) {
  const toneMap = {
    ok: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warn: "bg-amber-50 text-amber-700 border-amber-200",
    bad: "bg-red-50 text-red-700 border-red-200",
    muted: "bg-secondary text-foreground border-border",
  } as const;
  return (
    <div className={`flex items-center justify-between rounded-md border p-4 ${toneMap[tone]}`}>
      <div>
        <div className="text-[11px] uppercase tracking-wider opacity-80">{label}</div>
        <div className="font-display text-2xl">{value}</div>
      </div>
      <Icon className="h-5 w-5 opacity-70" />
    </div>
  );
}

const activity = [
  { text: "Order #MAAYA48219 placed by Anika S. — ₹14,800", time: "2 minutes ago" },
  { text: "Payment captured via Razorpay — ₹8,499", time: "18 minutes ago" },
  { text: "Low stock alert: Banarasi Crimson Silk (3 left)", time: "1 hour ago" },
  { text: "New review (★ 5.0) on Kanjivaram Royal Teal", time: "3 hours ago" },
  { text: "Order #MAAYA48202 marked Shipped via Bluedart", time: "Yesterday" },
];

// Tiny seeded RNG for stable mock data.
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
