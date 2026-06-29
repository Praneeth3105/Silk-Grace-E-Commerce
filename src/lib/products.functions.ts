import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

export const listProductsPublic = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const { data, error } = await sb
    .from("products")
    .select("id,name,category,fabric,color,price,mrp,image,rating,reviews,badge,sku,description,care,in_stock,sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { rows: data ?? [] };
});

const productSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  name: z.string().trim().min(2).max(120),
  category: z.enum(["Silk", "Cotton", "Designer", "Wedding"]),
  fabric: z.string().trim().min(2).max(80),
  color: z.string().trim().min(2).max(60),
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative(),
  image: z.string().trim().min(1).max(1000),
  rating: z.number().min(0).max(5).default(4.5),
  reviews: z.number().int().nonnegative().default(0),
  badge: z.string().trim().max(40).optional().nullable(),
  sku: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(2000),
  care: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  in_stock: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => productSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("products").upsert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
