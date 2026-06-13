import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth, assertAdmin } from "./_guard";

export const listOrders = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      status: z.string().optional(),
      search: z.string().max(100).optional(),
      limit: z.number().int().min(1).max(200).default(100),
    }).parse(d ?? {})
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let q = context.supabase
      .from("orders")
      .select("id, order_number, email, status, payment_status, fulfillment_status, total, currency, created_at, customer_id, customers(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (data.status && data.status !== "all") q = q.eq("status", data.status as "pending" | "paid" | "shipped" | "delivered" | "cancelled" | "refunded");
    if (data.search) {
      q = q.or(`order_number.ilike.%${data.search}%,email.ilike.%${data.search}%`);
    }
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows;
  });

export const getOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: order, error } = await context.supabase
      .from("orders")
      .select("*, customers(id, full_name, email, phone)")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    const { data: items } = await context.supabase
      .from("order_items")
      .select("*")
      .eq("order_id", data.id)
      .order("created_at");
    return { order, items: items ?? [] };
  });

const statusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled", "refunded"]).optional(),
  payment_status: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
  fulfillment_status: z.enum(["unfulfilled", "partial", "fulfilled"]).optional(),
  tracking_number: z.string().max(100).nullable().optional(),
  tracking_url: z.string().url().nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
});

export const updateOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => statusSchema.parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const update: Record<string, any> = {};
    if (data.status !== undefined) {
      update.status = data.status;
      if (data.status === "paid") update.paid_at = new Date().toISOString();
      if (data.status === "shipped") update.shipped_at = new Date().toISOString();
      if (data.status === "delivered") update.delivered_at = new Date().toISOString();
      if (data.status === "cancelled") update.cancelled_at = new Date().toISOString();
    }
    if (data.payment_status !== undefined) update.payment_status = data.payment_status;
    if (data.fulfillment_status !== undefined) update.fulfillment_status = data.fulfillment_status;
    if (data.tracking_number !== undefined) update.tracking_number = data.tracking_number;
    if (data.tracking_url !== undefined) update.tracking_url = data.tracking_url;
    if (data.notes !== undefined) update.notes = data.notes;
    const { error } = await (context.supabase.from("orders") as any).update(update).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
