import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  IndianRupee, ShoppingBag, Users, TrendingUp, ArrowUpRight, ShieldAlert, RefreshCw,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/products";
import { getAdminOverview, listAllOrders, updateOrder, isCurrentUserAdmin } from "@/lib/admin.functions";
import { listProductsPublic, upsertProduct, deleteProduct } from "@/lib/products.functions";
import { Pencil, Trash2, Plus as PlusIcon } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin · Overview — Maaya" }] }),
  component: AdminPage,
});

function AdminPage() {
  const checkAdmin = useServerFn(isCurrentUserAdmin);
  const { data: gate, isLoading: gating } = useQuery({
    queryKey: ["admin", "gate"],
    queryFn: () => checkAdmin(),
  });

  if (gating) return <FullCenter>Checking access…</FullCenter>;
  if (!gate?.isAdmin) return <NotAdmin />;
  return <AdminDashboard />;
}

function NotAdmin() {
  const [email, setEmail] = useState<string>("");
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <ShieldAlert className="mx-auto h-12 w-12 text-[var(--gold)]" />
      <h1 className="mt-4 font-display text-3xl">Admin access required</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Signed in as <span className="font-mono">{email}</span>, but this account doesn't have the
        <code className="mx-1 rounded bg-secondary px-1.5 py-0.5">admin</code> role yet.
      </p>
      <p className="mt-4 text-xs text-muted-foreground">
        Promote a user by inserting a row into <code className="mx-1 rounded bg-secondary px-1.5 py-0.5">user_roles (user_id, role='admin')</code> via the Cloud dashboard.
      </p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-cream">Back to store</Link>
    </div>
  );
}

type OrderStatus = "all" | "pending" | "paid" | "shipped" | "delivered" | "cancelled" | "failed";

function AdminDashboard() {
  const overviewFn = useServerFn(getAdminOverview);
  const ordersFn = useServerFn(listAllOrders);
  const updateFn = useServerFn(updateOrder);
  const qc = useQueryClient();

  // Filter state
  const [status, setStatus] = useState<OrderStatus>("all");
  const [email, setEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Debounce email
  useEffect(() => {
    const t = setTimeout(() => { setEmail(emailInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [emailInput]);

  const { data: ov } = useQuery({ queryKey: ["admin", "overview"], queryFn: () => overviewFn() });
  const { data: ordersData, isFetching } = useQuery({
    queryKey: ["admin", "orders", { status, email, from, to, page, pageSize }],
    queryFn: () => ordersFn({ data: { status, email, from, to, page, pageSize } }),
  });

  const orders = ordersData?.rows ?? [];
  const total = ordersData?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const update = useMutation({
    mutationFn: (v: { id: string; status: any; tracking_number?: string | null; carrier?: string | null }) =>
      updateFn({ data: v }),
    onSuccess: () => {
      toast("Order updated");
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e: any) => toast(e?.message ?? "Update failed"),
  });

  const resetFilters = () => {
    setStatus("all"); setEmail(""); setEmailInput(""); setFrom(""); setTo(""); setPage(1);
  };

  const kpi = ov?.kpi ?? { totalRevenue: 0, totalOrders: 0, aov: 0, customers: 0 };

  return (
    <div className="min-h-screen bg-secondary/40">
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)]">Admin</p>
            <h1 className="font-display text-3xl md:text-4xl">Overview</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => qc.invalidateQueries({ queryKey: ["admin"] })} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-medium">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
            <Link to="/" className="text-xs underline text-muted-foreground">Back to site</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-6 py-8 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi icon={IndianRupee} label="Total Revenue" value={formatINR(kpi.totalRevenue)} />
          <Kpi icon={ShoppingBag} label="Orders" value={kpi.totalOrders.toLocaleString("en-IN")} />
          <Kpi icon={TrendingUp} label="Avg. Order Value" value={formatINR(kpi.aov)} />
          <Kpi icon={Users} label="Customers" value={kpi.customers.toLocaleString("en-IN")} />
        </div>

        <Card title="Revenue (last 12 months)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ov?.series ?? []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
                       tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ background: "#111", border: "1px solid #D4AF37", borderRadius: 6, color: "#fff", fontSize: 12 }}
                  formatter={(v: number) => formatINR(v)}
                />
                <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Orders" subtitle={`${total.toLocaleString("en-IN")} matching · page ${page} of ${totalPages}`}>
          {/* Filters */}
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">Status</label>
              <select
                value={status}
                onChange={(e) => { setStatus(e.target.value as OrderStatus); setPage(1); }}
                className="w-full rounded-md border border-border bg-background px-2 py-2 text-xs"
              >
                {["all", "pending", "paid", "shipped", "delivered", "cancelled", "failed"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">Customer email</label>
              <input
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="search by email…"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">From</label>
              <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }}
                className="w-full rounded-md border border-border bg-background px-2 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">To</label>
              <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }}
                className="w-full rounded-md border border-border bg-background px-2 py-2 text-xs" />
            </div>
          </div>
          <div className="mb-3 flex items-center justify-between">
            <button onClick={resetFilters} className="text-xs text-muted-foreground underline">Reset filters</button>
            {isFetching && <span className="text-xs text-muted-foreground">Loading…</span>}
          </div>

          {orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No orders match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Tracking</th>
                    <th className="py-2 pr-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o: any) => <OrderRow key={o.id} order={o} onSave={(v) => update.mutate(v)} saving={update.isPending} />)}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Showing {orders.length === 0 ? 0 : (page - 1) * pageSize + 1}–{(page - 1) * pageSize + orders.length} of {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-40"
              >Prev</button>
              <span className="px-2">Page {page} / {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-40"
              >Next</button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function OrderRow({ order, onSave, saving }: { order: any; onSave: (v: any) => void; saving: boolean }) {
  const [status, setStatus] = useState(order.status);
  const [tracking, setTracking] = useState(order.tracking_number ?? "");
  const [carrier, setCarrier] = useState(order.carrier ?? "");
  const dirty = status !== order.status || tracking !== (order.tracking_number ?? "") || carrier !== (order.carrier ?? "");
  return (
    <tr className="border-b border-border align-middle">
      <td className="py-3 pr-3 font-mono text-xs">{order.order_number}</td>
      <td className="py-3 pr-3"><div className="font-medium">{order.customer_name}</div><div className="text-xs text-muted-foreground">{order.customer_email}</div></td>
      <td className="py-3 pr-3 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</td>
      <td className="py-3 pr-3 font-semibold">{formatINR(Number(order.total))}</td>
      <td className="py-3 pr-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border border-border bg-background px-2 py-1 text-xs">
          {["pending", "paid", "shipped", "delivered", "cancelled", "failed"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
      <td className="py-3 pr-3">
        <div className="flex flex-col gap-1">
          <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking #" className="w-32 rounded-md border border-border bg-background px-2 py-1 text-xs" />
          <input value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Carrier" className="w-32 rounded-md border border-border bg-background px-2 py-1 text-xs" />
        </div>
      </td>
      <td className="py-3 pr-3">
        <button
          disabled={!dirty || saving}
          onClick={() => onSave({ id: order.id, status, tracking_number: tracking, carrier })}
          className="rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream disabled:opacity-40"
        >Save</button>
      </td>
    </tr>
  );
}

function Kpi({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-[var(--gold)]" />
      </div>
      <div className="mt-3 font-display text-3xl">{value}</div>
      <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
        <ArrowUpRight className="h-3 w-3" /> live data
      </div>
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-background p-5">
      <header className="mb-4">
        <h2 className="font-display text-lg">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </header>
      {children}
    </section>
  );
}

function FullCenter({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">{children}</div>;
}
