import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { useCart, formatINR } from "@/lib/cart";
import { placeOrder } from "@/lib/checkout.functions";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/razorpay.functions";
import { notify } from "@/lib/notify";
import { CheckCircle2, CreditCard, Banknote } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout — Sitare Wargi" }, { name: "robots", content: "noindex" }],
    scripts: [{ src: "https://checkout.razorpay.com/v1/checkout.js", async: true }],
  }),
  component: CheckoutPage,
});

type PayMethod = "razorpay" | "cod";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, total, clear } = useCart();
  const submitCod = useServerFn(placeOrder);
  const createRzp = useServerFn(createRazorpayOrder);
  const verifyRzp = useServerFn(verifyRazorpayPayment);

  const shipping = total >= 1499 || total === 0 ? 0 : 99;
  const grand = total + shipping;

  const [method, setMethod] = useState<PayMethod>("razorpay");
  const [paying, setPaying] = useState(false);
  const [form, setForm] = useState({
    email: "",
    full_name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const buildPayload = () => ({
    email: form.email,
    shipping_fee: shipping,
    shipping: {
      full_name: form.full_name,
      phone: form.phone,
      line1: form.line1,
      line2: form.line2 || null,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      country: "India",
    },
    items: items.map((i) => ({
      product_id: i.productId,
      variant_id: i.variantId ?? null,
      name: i.name,
      variant_label: i.variantLabel ?? i.size ?? null,
      sku: i.sku ?? null,
      price: i.price,
      quantity: i.quantity,
      image_url: i.image,
    })),
  });

  const codMut = useMutation({
    mutationFn: () => submitCod({ data: buildPayload() }),
    onSuccess: (r) => {
      notify.orderPlaced(r.order_number);
      clear();
      navigate({ to: "/", search: { ordered: r.order_number } as any });
    },
    onError: (e: any) => notify.error("Couldn't place order", e?.message ?? "Please try again."),
  });

  async function payWithRazorpay() {
    if (paying) return;
    setPaying(true);
    try {
      const ok = await loadRazorpayScript();
      if (!ok) throw new Error("Could not load Razorpay. Please check your connection.");

      const rzp = await createRzp({ data: buildPayload() });

      const Razorpay = (window as any).Razorpay;
      const options = {
        key: rzp.key_id,
        amount: rzp.amount,
        currency: rzp.currency,
        name: "Sitare Wargi",
        description: `Order ${rzp.order_number}`,
        order_id: rzp.razorpay_order_id,
        prefill: {
          name: form.full_name,
          email: form.email,
          contact: form.phone,
        },
        notes: { order_number: String(rzp.order_number) },
        theme: { color: "#111111" },
        handler: async (response: any) => {
          try {
            const v = await verifyRzp({
              data: {
                order_id: rzp.order_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            notify.orderPlaced(v.order_number);
            clear();
            navigate({ to: "/", search: { ordered: v.order_number } as any });
          } catch (err: any) {
            notify.error("Payment verification failed", err?.message ?? "Please contact support.");
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            notify.error("Payment cancelled", "You can try again when ready.");
          },
        },
      };
      const instance = new Razorpay(options);
      instance.on("payment.failed", (resp: any) => {
        setPaying(false);
        notify.error("Payment failed", resp?.error?.description ?? "Please try a different method.");
      });
      instance.open();
    } catch (e: any) {
      setPaying(false);
      notify.error("Couldn't start payment", e?.message ?? "Please try again.");
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "cod") codMut.mutate();
    else payWithRazorpay();
  };

  const busy = paying || codMut.isPending;

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <h1 className="font-heading text-3xl mb-3">Your bag is empty</h1>
          <Link to="/shop" className="text-primary hover:underline">Continue shopping →</Link>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Checkout</h1>
        <form onSubmit={onSubmit} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Section title="Contact">
              <Input label="Email *" type="email" required value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            </Section>
            <Section title="Shipping address">
              <div className="grid sm:grid-cols-2 gap-3">
                <Input label="Full name *" required value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
                <Input label="Phone *" required value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              </div>
              <Input label="Address line 1 *" required value={form.line1} onChange={(v) => setForm({ ...form, line1: v })} />
              <Input label="Address line 2" value={form.line2} onChange={(v) => setForm({ ...form, line2: v })} />
              <div className="grid sm:grid-cols-3 gap-3">
                <Input label="City *" required value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
                <Input label="State *" required value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
                <Input label="Pincode *" required value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v })} />
              </div>
            </Section>
            <Section title="Payment">
              <div className="space-y-2">
                <PayOption
                  active={method === "razorpay"}
                  onClick={() => setMethod("razorpay")}
                  icon={<CreditCard className="h-5 w-5" />}
                  title="Pay online"
                  subtitle="UPI · Cards · Net Banking · Wallets (via Razorpay)"
                />
                <PayOption
                  active={method === "cod"}
                  onClick={() => setMethod("cod")}
                  icon={<Banknote className="h-5 w-5" />}
                  title="Cash on delivery"
                  subtitle="Pay when your order arrives"
                />
              </div>
            </Section>
          </div>

          <aside className="bg-blush p-6 rounded-lg h-fit space-y-4">
            <h2 className="font-heading text-xl">Order summary</h2>
            <ul className="divide-y divide-border/50">
              {items.map((i) => (
                <li key={i.id} className="py-3 flex gap-3">
                  <img src={i.image} alt={i.name} className="h-16 w-14 object-cover rounded" />
                  <div className="flex-1 min-w-0 text-sm">
                    <div className="font-medium truncate">{i.name}</div>
                    {(i.variantLabel || i.size) && <div className="text-xs text-muted-foreground">{i.variantLabel ?? i.size}</div>}
                    <div className="text-xs text-muted-foreground">Qty {i.quantity}</div>
                  </div>
                  <div className="text-sm font-medium">{formatINR(i.price * i.quantity)}</div>
                </li>
              ))}
            </ul>
            <div className="space-y-2 text-sm border-t border-border/50 pt-3">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(total)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
              <div className="flex justify-between pt-2 border-t border-border/50 font-semibold text-base"><span>Total</span><span>{formatINR(grand)}</span></div>
            </div>
            <button type="submit" disabled={busy} className="w-full bg-primary text-primary-foreground py-3.5 text-xs tracking-[0.2em] uppercase font-medium hover:opacity-90 disabled:opacity-60 rounded">
              {busy ? (method === "cod" ? "Placing order…" : "Opening payment…") : method === "cod" ? "Place order" : `Pay ${formatINR(grand)}`}
            </button>
            <p className="text-[10px] text-muted-foreground text-center tracking-wider">Secure checkout. Taxes included.</p>
          </aside>
        </form>
      </div>
    </SiteLayout>
  );
}

function PayOption({ active, onClick, icon, title, subtitle }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left flex items-start gap-3 p-3 border rounded-md transition ${active ? "border-primary bg-primary/5" : "border-border hover:border-foreground/30"}`}
    >
      <span className={`mt-0.5 ${active ? "text-primary" : "text-muted-foreground"}`}>{active ? <CheckCircle2 className="h-5 w-5" /> : icon}</span>
      <span className="flex-1">
        <span className="block font-medium text-sm">{title}</span>
        <span className="block text-xs text-muted-foreground mt-0.5">{subtitle}</span>
      </span>
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-background rounded-lg border border-border p-5 space-y-3">
      <h2 className="font-medium text-sm">{title}</h2>
      {children}
    </section>
  );
}

function Input({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="input" />
    </div>
  );
}
