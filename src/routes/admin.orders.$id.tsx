import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, CheckCircle, Truck, PackageCheck, XCircle } from "lucide-react";
import { notify } from "@/lib/notify";
import { getOrder, updateOrder } from "@/lib/admin/orders.functions";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin/orders/$id")({
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const fetch = useServerFn(getOrder);
  const update = useServerFn(updateOrder);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => fetch({ data: { id } }),
  });

  const mut = useMutation({
    mutationFn: (patch: any) => update({ data: { id, ...patch } }),
    onSuccess: () => {
      notify.success("Order updated");
      qc.invalidateQueries({ queryKey: ["admin-order", id] });
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  if (isLoading || !data) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const { order, items } = data;
  const addr = order.shipping_address as any;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl space-y-6">
      <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> Back to orders
      </Link>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-3xl">Order #{order.order_number}</h1>
          <p className="text-sm text-muted-foreground mt-1">{new Date(order.created_at).toLocaleString()}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.payment_status !== "paid" && (
            <button onClick={() => mut.mutate({ payment_status: "paid", status: "paid" })} className="action-btn bg-emerald-600 text-white hover:bg-emerald-700">
              <CheckCircle className="h-4 w-4" /> Mark paid
            </button>
          )}
          {order.status !== "shipped" && order.status !== "delivered" && (
            <button onClick={() => mut.mutate({ status: "shipped", fulfillment_status: "fulfilled" })} className="action-btn bg-blue-600 text-white hover:bg-blue-700">
              <Truck className="h-4 w-4" /> Mark shipped
            </button>
          )}
          {order.status !== "delivered" && (
            <button onClick={() => mut.mutate({ status: "delivered" })} className="action-btn bg-emerald-600 text-white hover:bg-emerald-700">
              <PackageCheck className="h-4 w-4" /> Delivered
            </button>
          )}
          {order.status !== "cancelled" && (
            <button onClick={() => { if (confirm("Cancel this order?")) mut.mutate({ status: "cancelled" }); }} className="action-btn bg-background border border-border hover:bg-muted">
              <XCircle className="h-4 w-4" /> Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-background rounded-lg border border-border">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <h2 className="font-medium">Items</h2>
              <Badges order={order} />
            </div>
            <ul className="divide-y divide-border">
              {items.map((it: any) => (
                <li key={it.id} className="p-4 flex gap-3 items-center">
                  <div className="h-14 w-14 bg-muted rounded overflow-hidden flex-shrink-0">
                    {it.image_url && <img src={it.image_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{it.name}</div>
                    {it.variant_label && <div className="text-xs text-muted-foreground">{it.variant_label}</div>}
                    <div className="text-xs text-muted-foreground">SKU: {it.sku ?? "—"}</div>
                  </div>
                  <div className="text-right text-sm">
                    <div>{formatINR(Number(it.price))} × {it.quantity}</div>
                    <div className="font-semibold">{formatINR(Number(it.price) * it.quantity)}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-border p-4 space-y-1 text-sm">
              <Row label="Subtotal" value={formatINR(Number(order.subtotal))} />
              <Row label="Shipping" value={formatINR(Number(order.shipping))} />
              {Number(order.tax) > 0 && <Row label="Tax" value={formatINR(Number(order.tax))} />}
              {Number(order.discount) > 0 && <Row label="Discount" value={`- ${formatINR(Number(order.discount))}`} />}
              <Row label="Total" value={formatINR(Number(order.total))} bold />
            </div>
          </section>

          <section className="bg-background rounded-lg border border-border">
            <div className="px-5 py-3 border-b border-border"><h2 className="font-medium">Tracking & notes</h2></div>
            <div className="p-5 space-y-3 text-sm">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Tracking number</label>
                  <input defaultValue={order.tracking_number ?? ""} onBlur={(e) => { if (e.target.value !== (order.tracking_number ?? "")) mut.mutate({ tracking_number: e.target.value || null }); }} className="input" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Tracking URL</label>
                  <input defaultValue={order.tracking_url ?? ""} onBlur={(e) => { if (e.target.value !== (order.tracking_url ?? "")) mut.mutate({ tracking_url: e.target.value || null }); }} className="input" placeholder="https://…" />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Internal notes</label>
                <textarea rows={3} defaultValue={order.notes ?? ""} onBlur={(e) => { if (e.target.value !== (order.notes ?? "")) mut.mutate({ notes: e.target.value || null }); }} className="input" />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-background rounded-lg border border-border p-5 space-y-2">
            <h2 className="font-medium mb-2">Customer</h2>
            <div className="text-sm">{order.customers?.full_name ?? "—"}</div>
            <div className="text-xs text-muted-foreground">{order.email}</div>
            {order.phone && <div className="text-xs text-muted-foreground">{order.phone}</div>}
            {order.customer_id && (
              <Link to="/admin/customers/$id" params={{ id: order.customer_id }} className="text-xs text-primary hover:underline mt-2 inline-block">
                View customer →
              </Link>
            )}
          </section>

          {addr && (
            <section className="bg-background rounded-lg border border-border p-5 space-y-1 text-sm">
              <h2 className="font-medium mb-2">Shipping address</h2>
              <div>{addr.full_name}</div>
              <div>{addr.line1}</div>
              {addr.line2 && <div>{addr.line2}</div>}
              <div>{addr.city}, {addr.state} {addr.pincode}</div>
              <div>{addr.country}</div>
              <div className="text-muted-foreground">{addr.phone}</div>
            </section>
          )}

          <section className="bg-background rounded-lg border border-border p-5 text-sm space-y-2">
            <h2 className="font-medium">Timeline</h2>
            <TimelineRow label="Created" at={order.created_at} />
            <TimelineRow label="Paid" at={order.paid_at} />
            <TimelineRow label="Shipped" at={order.shipped_at} />
            <TimelineRow label="Delivered" at={order.delivered_at} />
            {order.cancelled_at && <TimelineRow label="Cancelled" at={order.cancelled_at} />}
          </section>
        </div>
      </div>

      <style>{`.action-btn{display:inline-flex;align-items:center;gap:0.4rem;padding:0.5rem 0.9rem;border-radius:6px;font-size:0.75rem;font-weight:500;text-transform:uppercase;letter-spacing:0.05em;transition:opacity 0.15s}`}</style>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "pt-2 border-t border-border font-semibold text-base" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function TimelineRow({ label, at }: { label: string; at: string | null }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span>{at ? new Date(at).toLocaleString() : "—"}</span>
    </div>
  );
}

function Badges({ order }: { order: any }) {
  return (
    <div className="flex gap-1.5">
      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted uppercase tracking-wider">{order.status}</span>
      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted uppercase tracking-wider">{order.payment_status}</span>
    </div>
  );
}
