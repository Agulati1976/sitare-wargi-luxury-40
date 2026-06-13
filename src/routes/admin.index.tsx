import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/admin/dashboard.functions";
import { formatINR } from "@/lib/cart";
import { ShoppingCart, Package, Users, TrendingUp, AlertTriangle, Clock } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: DashboardPage,
});

function DashboardPage() {
  const fetchStats = useServerFn(getDashboardStats);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => fetchStats(),
  });

  if (isLoading || !data) {
    return <div className="p-8 text-muted-foreground">Loading dashboard…</div>;
  }

  const kpis = [
    { label: "Revenue (30d)", value: formatINR(data.revenue.d30), icon: TrendingUp, accent: "text-emerald-600" },
    { label: "Revenue (7d)", value: formatINR(data.revenue.d7), icon: TrendingUp, accent: "text-emerald-600" },
    { label: "Revenue (today)", value: formatINR(data.revenue.today), icon: TrendingUp, accent: "text-emerald-600" },
    { label: "Orders today", value: data.todayOrders, icon: ShoppingCart, accent: "text-primary" },
    { label: "Pending orders", value: data.pendingOrders, icon: Clock, accent: "text-amber-600" },
    { label: "AOV (30d)", value: formatINR(Math.round(data.aov)), icon: TrendingUp, accent: "text-foreground" },
    { label: "Total products", value: data.totals.products, icon: Package, accent: "text-foreground" },
    { label: "Total customers", value: data.totals.customers, icon: Users, accent: "text-foreground" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of your store performance</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-background rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{k.label}</span>
                <Icon className={`h-4 w-4 ${k.accent}`} />
              </div>
              <div className="mt-2 text-2xl font-semibold">{k.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-background rounded-lg border border-border">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-medium">Recent orders</h2>
            <Link to="/admin/orders" className="text-xs text-primary hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-border">
            {data.recentOrders.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">No orders yet</p>
            )}
            {data.recentOrders.map((o: any) => (
              <Link key={o.id} to="/admin/orders/$id" params={{ id: o.id }} className="flex items-center justify-between px-5 py-3 hover:bg-muted/40">
                <div className="min-w-0">
                  <div className="font-medium text-sm">{o.email}</div>
                  <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-sm">{formatINR(Number(o.total))}</div>
                  <StatusPill status={o.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-background rounded-lg border border-border">
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="font-medium">Low stock alerts</h2>
          </div>
          <div className="divide-y divide-border">
            {data.lowStockVariants.length === 0 && data.lowStockProducts.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">All stock levels healthy</p>
            )}
            {data.lowStockVariants.map((v: any) => (
              <Link key={v.id} to="/admin/products/$id" params={{ id: v.product_id }} className="flex items-center justify-between px-5 py-3 hover:bg-muted/40">
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{v.products?.name}</div>
                  <div className="text-xs text-muted-foreground">SKU: {v.sku ?? "—"}</div>
                </div>
                <span className="text-sm font-semibold text-amber-600">{v.stock} left</span>
              </Link>
            ))}
            {data.lowStockProducts.map((p: any) => (
              <Link key={p.id} to="/admin/products/$id" params={{ id: p.id }} className="flex items-center justify-between px-5 py-3 hover:bg-muted/40">
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{p.name}</div>
                  <div className="text-xs text-muted-foreground">No variants</div>
                </div>
                <span className="text-sm font-semibold text-amber-600">{p.stock} left</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    paid: "bg-emerald-100 text-emerald-700",
    shipped: "bg-blue-100 text-blue-700",
    delivered: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-rose-100 text-rose-700",
    refunded: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${map[status] ?? "bg-muted"}`}>{status}</span>;
}
