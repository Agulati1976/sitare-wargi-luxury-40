import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth, assertAdmin } from "./_guard";

export const listCustomers = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ search: z.string().max(100).optional() }).parse(d ?? {})
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let q = context.supabase
      .from("customers")
      .select("id, email, full_name, phone, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (data.search) q = q.or(`email.ilike.%${data.search}%,full_name.ilike.%${data.search}%`);
    const { data: customers, error } = await q;
    if (error) throw new Error(error.message);

    // attach order stats
    const ids = (customers ?? []).map((c: any) => c.id);
    if (ids.length === 0) return [];
    const { data: orders } = await context.supabase
      .from("orders")
      .select("customer_id, total, created_at")
      .in("customer_id", ids);
    const stats = new Map<string, { count: number; total: number; last: string | null }>();
    for (const o of orders ?? []) {
      const s = stats.get(o.customer_id!) ?? { count: 0, total: 0, last: null };
      s.count += 1;
      s.total += Number(o.total);
      if (!s.last || o.created_at > s.last) s.last = o.created_at;
      stats.set(o.customer_id!, s);
    }
    return (customers ?? []).map((c: any) => ({
      ...c,
      orders_count: stats.get(c.id)?.count ?? 0,
      total_spent: stats.get(c.id)?.total ?? 0,
      last_order_at: stats.get(c.id)?.last ?? null,
    }));
  });

export const getCustomer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: customer, error } = await context.supabase
      .from("customers").select("*").eq("id", data.id).single();
    if (error) throw new Error(error.message);
    const { data: orders } = await context.supabase
      .from("orders")
      .select("id, order_number, status, payment_status, total, created_at")
      .eq("customer_id", data.id)
      .order("created_at", { ascending: false });
    const { data: addresses } = await context.supabase
      .from("addresses").select("*").eq("customer_id", data.id);
    return { customer, orders: orders ?? [], addresses: addresses ?? [] };
  });
