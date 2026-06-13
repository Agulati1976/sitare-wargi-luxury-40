import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { listCustomers } from "@/lib/admin/customers.functions";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin/customers/")({
  component: CustomersListPage,
});

function CustomersListPage() {
  const fetchList = useServerFn(listCustomers);
  const [search, setSearch] = useState("");

  const { data: customers, isLoading } = useQuery({
    queryKey: ["admin-customers", search],
    queryFn: () => fetchList({ data: { search: search || undefined } }),
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl">Customers</h1>
        <p className="text-sm text-muted-foreground mt-1">{customers?.length ?? 0} customers</p>
      </div>

      <div className="bg-background rounded-lg border border-border">
        <div className="p-4 border-b border-border">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" className="input !pl-9" />
          </div>
        </div>

        {isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading…</p>
        ) : (customers ?? []).length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No customers yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Customer</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Email</th>
                  <th className="text-right p-3 font-medium">Orders</th>
                  <th className="text-right p-3 font-medium">Total spent</th>
                  <th className="text-left p-3 font-medium hidden lg:table-cell">Last order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(customers ?? []).map((c: any) => (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="p-3">
                      <Link to="/admin/customers/$id" params={{ id: c.id }} className="font-medium text-primary hover:underline">
                        {c.full_name ?? c.email}
                      </Link>
                    </td>
                    <td className="p-3 hidden md:table-cell text-muted-foreground">{c.email}</td>
                    <td className="p-3 text-right">{c.orders_count}</td>
                    <td className="p-3 text-right font-medium">{formatINR(c.total_spent)}</td>
                    <td className="p-3 hidden lg:table-cell text-muted-foreground">{c.last_order_at ? new Date(c.last_order_at).toLocaleDateString() : "—"}</td>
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
