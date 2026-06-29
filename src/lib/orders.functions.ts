import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().regex(/^\d{10}$/),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/),
});

const itemSchema = z.object({
  product_id: z.string().min(1),
  product_name: z.string().min(1).max(200),
  product_image: z.string().max(1000).optional().nullable(),
  unit_price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
});

const createOrderSchema = z.object({
  subtotal: z.number().nonnegative(),
  shipping: z.number().nonnegative(),
  gst: z.number().nonnegative(),
  total: z.number().nonnegative(),
  gateway: z.string().min(1).max(40),
  payment_id: z.string().min(1).max(120),
  customer: customerSchema,
  items: z.array(itemSchema).min(1).max(50),
});

function makeOrderNumber() {
  return "MAAYA" + Date.now().toString().slice(-8);
}

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => createOrderSchema.parse(d))
  .handler(async ({ data, context }) => {
    const order_number = makeOrderNumber();
    const { data: order, error } = await context.supabase
      .from("orders")
      .insert({
        order_number,
        user_id: context.userId,
        status: "paid",
        subtotal: data.subtotal,
        shipping: data.shipping,
        gst: data.gst,
        total: data.total,
        gateway: data.gateway,
        payment_id: data.payment_id,
        customer_name: data.customer.name,
        customer_email: data.customer.email,
        customer_phone: data.customer.phone,
        shipping_address: data.customer.address,
        shipping_city: data.customer.city,
        shipping_state: data.customer.state,
        shipping_pincode: data.customer.pincode,
      })
      .select("id, order_number")
      .single();
    if (error || !order) throw new Error(error?.message ?? "Could not create order");

    const items = data.items.map(i => ({ ...i, order_id: order.id }));
    const { error: iErr } = await context.supabase.from("order_items").insert(items);
    if (iErr) throw new Error(iErr.message);

    return { id: order.id, order_number: order.order_number };
  });

export const listMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("orders")
      .select("id, order_number, status, total, created_at, tracking_number, carrier")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order, error } = await context.supabase
      .from("orders").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Not found");
    const { data: items, error: iErr } = await context.supabase
      .from("order_items").select("*").eq("order_id", data.id);
    if (iErr) throw new Error(iErr.message);
    return { order, items: items ?? [] };
  });
