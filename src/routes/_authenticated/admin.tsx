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

        <ProductsManager />
      </div>
    </div>
  );
}

type ProductForm = {
  id: string;
  name: string;
  category: "Silk" | "Cotton" | "Designer" | "Wedding";
  fabric: string;
  color: string;
  price: string;
  mrp: string;
  image: string;
  sku: string;
  description: string;
  badge: string;
  care: string;
  in_stock: boolean;
  sort_order: string;
};

const emptyForm: ProductForm = {
  id: "", name: "", category: "Silk", fabric: "", color: "",
  price: "", mrp: "", image: "", sku: "", description: "",
  badge: "", care: "", in_stock: true, sort_order: "0",
};

function ProductsManager() {
  const listFn = useServerFn(listProductsPublic);
  const upsertFn = useServerFn(upsertProduct);
  const deleteFn = useServerFn(deleteProduct);
  const qc = useQueryClient();

  const { data, isFetching } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: () => listFn(),
  });
  const rows = data?.rows ?? [];

  const [editing, setEditing] = useState<ProductForm | null>(null);
  const [showForm, setShowForm] = useState(false);

  const save = useMutation({
    mutationFn: (p: ProductForm) => upsertFn({ data: {
      id: p.id.trim(),
      name: p.name.trim(),
      category: p.category,
      fabric: p.fabric.trim(),
      color: p.color.trim(),
      price: Number(p.price),
      mrp: Number(p.mrp),
      image: p.image.trim(),
      sku: p.sku.trim(),
      description: p.description.trim(),
      badge: p.badge.trim() || null,
      care: p.care.split("\n").map(s => s.trim()).filter(Boolean),
      in_stock: p.in_stock,
      sort_order: Number(p.sort_order) || 0,
      rating: 4.5,
      reviews: 0,
    } }),
    onSuccess: () => {
      toast("Product saved");
      setShowForm(false); setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["catalog", "products"] });
    },
    onError: (e: any) => toast(e?.message ?? "Save failed"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast("Product deleted");
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["catalog", "products"] });
    },
    onError: (e: any) => toast(e?.message ?? "Delete failed"),
  });

  const startNew = () => {
    setEditing({ ...emptyForm });
    setShowForm(true);
  };

  const startEdit = (r: any) => {
    setEditing({
      id: r.id, name: r.name, category: r.category,
      fabric: r.fabric, color: r.color,
      price: String(r.price), mrp: String(r.mrp),
      image: r.image, sku: r.sku, description: r.description,
      badge: r.badge ?? "",
      care: Array.isArray(r.care) ? r.care.join("\n") : "",
      in_stock: r.in_stock !== false,
      sort_order: String(r.sort_order ?? 0),
    });
    setShowForm(true);
  };

  return (
    <Card title="Products" subtitle={`${rows.length} item${rows.length === 1 ? "" : "s"} in catalog`}>
      <div className="mb-3 flex items-center justify-between">
        <button onClick={startNew} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cream">
          <PlusIcon className="h-3 w-3" /> Add product
        </button>
        {isFetching && <span className="text-xs text-muted-foreground">Loading…</span>}
      </div>

      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No products yet. Add your first.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-3">Image</th>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Price</th>
                <th className="py-2 pr-3">SKU</th>
                <th className="py-2 pr-3">Stock</th>
                <th className="py-2 pr-3"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r: any) => (
                <tr key={r.id} className="border-b border-border align-middle">
                  <td className="py-2 pr-3">
                    <img src={r.image} alt="" className="h-12 w-12 rounded object-cover bg-muted" onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = "0.3"; }} />
                  </td>
                  <td className="py-2 pr-3">
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{r.id}</div>
                  </td>
                  <td className="py-2 pr-3 text-xs">{r.category}</td>
                  <td className="py-2 pr-3 font-semibold">{formatINR(Number(r.price))}</td>
                  <td className="py-2 pr-3 font-mono text-xs">{r.sku}</td>
                  <td className="py-2 pr-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${r.in_stock ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      {r.in_stock ? "In stock" : "Out"}
                    </span>
                  </td>
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => startEdit(r)} className="rounded-md border border-border p-1.5" title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                      <button
                        onClick={() => { if (confirm(`Delete "${r.name}"?`)) remove.mutate(r.id); }}
                        className="rounded-md border border-border p-1.5 text-rose-600" title="Delete"
                      ><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && editing && (
        <ProductForm
          value={editing}
          isEdit={rows.some((r: any) => r.id === editing.id)}
          saving={save.isPending}
          onChange={setEditing}
          onCancel={() => { setShowForm(false); setEditing(null); }}
          onSave={() => save.mutate(editing)}
        />
      )}
    </Card>
  );
}

function ProductForm({ value, isEdit, saving, onChange, onCancel, onSave }: {
  value: ProductForm;
  isEdit: boolean;
  saving: boolean;
  onChange: (v: ProductForm) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const set = <K extends keyof ProductForm>(k: K, v: ProductForm[K]) => onChange({ ...value, [k]: v });
  const inp = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm";
  const lbl = "mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={onCancel}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-2xl">{isEdit ? "Edit product" : "Add product"}</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={lbl}>Slug / ID <span className="text-rose-600">*</span></label>
            <input className={inp + " font-mono"} value={value.id} onChange={e => set("id", e.target.value)} disabled={isEdit} placeholder="e.g. royal-banarasi-red" />
            <p className="mt-1 text-[10px] text-muted-foreground">Lowercase letters, numbers, dashes. Used in the product URL.</p>
          </div>
          <div className="sm:col-span-2">
            <label className={lbl}>Name *</label>
            <input className={inp} value={value.name} onChange={e => set("name", e.target.value)} />
          </div>
          <div>
            <label className={lbl}>Category *</label>
            <select className={inp} value={value.category} onChange={e => set("category", e.target.value as any)}>
              {["Silk", "Cotton", "Designer", "Wedding"].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>SKU *</label>
            <input className={inp} value={value.sku} onChange={e => set("sku", e.target.value)} />
          </div>
          <div>
            <label className={lbl}>Fabric *</label>
            <input className={inp} value={value.fabric} onChange={e => set("fabric", e.target.value)} />
          </div>
          <div>
            <label className={lbl}>Color *</label>
            <input className={inp} value={value.color} onChange={e => set("color", e.target.value)} />
          </div>
          <div>
            <label className={lbl}>Price (₹) *</label>
            <input className={inp} type="number" min="0" value={value.price} onChange={e => set("price", e.target.value)} />
          </div>
          <div>
            <label className={lbl}>MRP (₹) *</label>
            <input className={inp} type="number" min="0" value={value.mrp} onChange={e => set("mrp", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={lbl}>Image URL *</label>
            <input className={inp} value={value.image} onChange={e => set("image", e.target.value)} placeholder="https://… or /uploads/..." />
          </div>
          <div>
            <label className={lbl}>Badge (optional)</label>
            <input className={inp} value={value.badge} onChange={e => set("badge", e.target.value)} placeholder="e.g. Bestseller" />
          </div>
          <div>
            <label className={lbl}>Sort order</label>
            <input className={inp} type="number" value={value.sort_order} onChange={e => set("sort_order", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={lbl}>Description *</label>
            <textarea className={inp + " min-h-[80px]"} value={value.description} onChange={e => set("description", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={lbl}>Care instructions (one per line)</label>
            <textarea className={inp + " min-h-[60px]"} value={value.care} onChange={e => set("care", e.target.value)} placeholder="Dry clean only&#10;Store folded in muslin" />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input id="in_stock" type="checkbox" checked={value.in_stock} onChange={e => set("in_stock", e.target.checked)} />
            <label htmlFor="in_stock" className="text-sm">In stock</label>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button onClick={onCancel} className="rounded-full border border-border px-5 py-2 text-xs font-semibold uppercase tracking-wider">Cancel</button>
          <button onClick={onSave} disabled={saving} className="rounded-full bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-wider text-cream disabled:opacity-50">
            {saving ? "Saving…" : "Save product"}
          </button>
        </div>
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
