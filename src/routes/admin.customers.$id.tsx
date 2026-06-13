import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { getCustomer } from "@/lib/admin/customers.functions";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin/customers/$id")({
  component: CustomerDetailPage,
});

function CustomerDetailPage() {
  const { id } = Route.useParams();
  const fetch = useServerFn(getCustomer);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-customer", id],
    queryFn: () => fetch({ data: { id } }),
  });

  if (isLoading || !data) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const { customer, orders, addresses } = data;

  const totalSpent = orders.filter((o: any) => o.payment_status === "paid").reduce((s: number, o: any) => s + Number(o.total), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl space-y-6">
      <Link to="/admin/customers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> Back to customers
      </Link>

      <div>
        <h1 className="font-heading text-3xl">{customer.full_name ?? customer.email}</h1>
        <p className="text-sm text-muted-foreground mt-1">{customer.email}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Stat label="Total orders" value={orders.length} />
        <Stat label="Total spent" value={formatINR(totalSpent)} />
        <Stat label="Customer since" value={new Date(customer.created_at).toLocaleDateString()} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-background rounded-lg border border-border">
          <div className="px-5 py-3 border-b border-border"><h2 className="font-medium">Order history</h2></div>
          {orders.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground text-center">No orders yet</p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.map((o: any) => (
                <li key={o.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <Link to="/admin/orders/$id" params={{ id: o.id }} className="font-medium text-primary hover:underline">#{o.order_number}</Link>
                    <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatINR(Number(o.total))}</div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted uppercase tracking-wider">{o.status}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="bg-background rounded-lg border border-border p-5 space-y-2 text-sm">
            <h2 className="font-medium mb-2">Contact</h2>
            <div>{customer.email}</div>
            {customer.phone && <div className="text-muted-foreground">{customer.phone}</div>}
          </section>

          {addresses.length > 0 && (
            <section className="bg-background rounded-lg border border-border p-5 space-y-3 text-sm">
              <h2 className="font-medium">Addresses</h2>
              {addresses.map((a: any) => (
                <div key={a.id} className="border-t border-border pt-2 first:border-0 first:pt-0">
                  <div>{a.full_name}</div>
                  <div>{a.line1}{a.line2 ? `, ${a.line2}` : ""}</div>
                  <div>{a.city}, {a.state} {a.pincode}</div>
                  <div className="text-muted-foreground">{a.phone}</div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return (
    <div className="bg-background rounded-lg p-4 border border-border">
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
    </div>
  );
}
