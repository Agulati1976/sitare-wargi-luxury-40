import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth, assertAdmin } from "./_guard";

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const d7 = new Date(now.getTime() - 7 * 86400000).toISOString();
    const d30 = new Date(now.getTime() - 30 * 86400000).toISOString();

    const { data: orders } = await context.supabase
      .from("orders")
      .select("id, total, status, payment_status, created_at, email")
      .gte("created_at", d30)
      .order("created_at", { ascending: false });

    const all = orders ?? [];
    const todayRev = all.filter((o) => o.created_at >= today && o.payment_status === "paid").reduce((s, o) => s + Number(o.total), 0);
    const d7Rev = all.filter((o) => o.created_at >= d7 && o.payment_status === "paid").reduce((s, o) => s + Number(o.total), 0);
    const d30Rev = all.filter((o) => o.payment_status === "paid").reduce((s, o) => s + Number(o.total), 0);
    const todayOrders = all.filter((o) => o.created_at >= today).length;
    const pendingOrders = all.filter((o) => o.status === "pending").length;
    const paidOrders = all.filter((o) => o.payment_status === "paid");
    const aov = paidOrders.length ? d30Rev / paidOrders.length : 0;

    const { count: productCount } = await context.supabase
      .from("products").select("*", { count: "exact", head: true });
    const { count: customerCount } = await context.supabase
      .from("customers").select("*", { count: "exact", head: true });

    // Low stock variants
    const { data: lowStockVariants } = await context.supabase
      .from("product_variants")
      .select("id, sku, stock, product_id, products(name, slug)")
      .lte("stock", 5)
      .eq("is_active", true)
      .order("stock", { ascending: true })
      .limit(10);

    const { data: lowStockProducts } = await context.supabase
      .from("products")
      .select("id, name, slug, stock")
      .lte("stock", 5)
      .eq("track_inventory", true)
      .order("stock", { ascending: true })
      .limit(10);

    return {
      revenue: { today: todayRev, d7: d7Rev, d30: d30Rev },
      todayOrders,
      pendingOrders,
      aov,
      totals: { products: productCount ?? 0, customers: customerCount ?? 0 },
      recentOrders: all.slice(0, 8),
      lowStockVariants: lowStockVariants ?? [],
      lowStockProducts: lowStockProducts ?? [],
    };
  });
