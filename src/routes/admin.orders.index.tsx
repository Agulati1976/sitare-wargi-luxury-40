import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { listOrders } from "@/lib/admin/orders.functions";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin/orders/")({
  component: OrdersListPage,
});

function OrdersListPage() {
  const fetchList = useServerFn(listOrders);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-orders", search, status],
    queryFn: () => fetchList({ data: { search: search || undefined, status } }),
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl">Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">{orders?.length ?? 0} orders</p>
      </div>

      <div className="bg-background rounded-lg border border-border">
        <div className="p-4 border-b border-border flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order # or email…" className="input !pl-9" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto">
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading…</p>
        ) : (orders ?? []).length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No orders found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Order</th>
                  <th className="text-left p-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="text-left p-3 font-medium">Customer</th>
                  <th className="text-left p-3 font-medium">Payment</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Fulfillment</th>
                  <th className="text-right p-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(orders ?? []).map((o: any) => (
                  <tr key={o.id} className="hover:bg-muted/30 cursor-pointer">
                    <td className="p-3">
                      <Link to="/admin/orders/$id" params={{ id: o.id }} className="font-medium text-primary hover:underline">#{o.order_number}</Link>
                      <StatusPill status={o.status} className="ml-2" />
                    </td>
                    <td className="p-3 hidden sm:table-cell text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="p-3 truncate max-w-[200px]">{o.customers?.full_name ?? o.email}</td>
                    <td className="p-3"><PaymentPill status={o.payment_status} /></td>
                    <td className="p-3 hidden md:table-cell"><FulfillmentPill status={o.fulfillment_status} /></td>
                    <td className="p-3 text-right font-medium">{formatINR(Number(o.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status, className = "" }: { status: string; className?: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    paid: "bg-emerald-100 text-emerald-700",
    shipped: "bg-blue-100 text-blue-700",
    delivered: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-rose-100 text-rose-700",
    refunded: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${map[status] ?? "bg-muted"} ${className}`}>{status}</span>;
}
function PaymentPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    paid: "bg-emerald-100 text-emerald-700",
    failed: "bg-rose-100 text-rose-700",
    refunded: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${map[status] ?? ""}`}>{status}</span>;
}
function FulfillmentPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    unfulfilled: "bg-amber-100 text-amber-700",
    partial: "bg-blue-100 text-blue-700",
    fulfilled: "bg-emerald-100 text-emerald-700",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${map[status] ?? ""}`}>{status}</span>;
}
