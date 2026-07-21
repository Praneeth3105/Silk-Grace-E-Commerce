import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

export const isCurrentUserAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    return { isAdmin: !!data };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);

    const { data: orders, error } = await context.supabase
      .from("orders")
      .select("id, total, status, created_at, customer_name, order_number")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);

    const list = orders ?? [];
    const totalRevenue = list.filter(o => o.status !== "cancelled" && o.status !== "failed")
                             .reduce((s, o) => s + Number(o.total), 0);
    const totalOrders = list.length;
    const aov = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;

    // Unique customers via auth — easiest from orders
    const { data: customersData } = await context.supabase
      .from("orders").select("user_id");
    const customers = new Set((customersData ?? []).map(r => r.user_id)).size;

    // 12-month series
    const now = new Date();
    const series = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleString("en", { month: "short" }), revenue: 0, orders: 0 };
    });
    const idx = new Map(series.map((s, i) => [s.key, i]));
    for (const o of list) {
      const d = new Date(o.created_at);
      const k = `${d.getFullYear()}-${d.getMonth()}`;
      const i = idx.get(k);
      if (i !== undefined && o.status !== "cancelled" && o.status !== "failed") {
        series[i].revenue += Number(o.total);
        series[i].orders += 1;
      }
    }

    const statusCounts: Record<string, number> = {};
    for (const o of list) statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;

    return {
      kpi: { totalRevenue, totalOrders, aov, customers },
      series,
      statusCounts,
      recentOrders: list.slice(0, 8),
    };
  });

const listOrdersSchema = z.object({
  status: z.enum(["all", "pending", "paid", "shipped", "delivered", "cancelled", "failed"]).optional().default("all"),
  email: z.string().trim().max(255).optional().default(""),
  from: z.string().optional().default(""), // ISO date yyyy-mm-dd
  to: z.string().optional().default(""),
  page: z.number().int().min(1).optional().default(1),
  pageSize: z.number().int().min(5).max(100).optional().default(20),
});

export const listAllOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => listOrdersSchema.parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { status, email, from, to, page, pageSize } = data;

    let q = context.supabase
      .from("orders")
      .select(
        "id, order_number, status, total, created_at, customer_name, customer_email, tracking_number, carrier",
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    if (status && status !== "all") q = q.eq("status", status);
    if (email) q = q.ilike("customer_email", `%${email}%`);
    if (from) q = q.gte("created_at", new Date(from + "T00:00:00").toISOString());
    if (to) q = q.lte("created_at", new Date(to + "T23:59:59").toISOString());

    const fromIdx = (page - 1) * pageSize;
    const toIdx = fromIdx + pageSize - 1;
    q = q.range(fromIdx, toIdx);

    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0, page, pageSize };
  });

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled", "failed"]),
  tracking_number: z.string().trim().max(60).optional().nullable(),
  carrier: z.string().trim().max(60).optional().nullable(),
});

export const updateOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => updateSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("orders")
      .update({
        status: data.status,
        tracking_number: data.tracking_number || null,
        carrier: data.carrier || null,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

