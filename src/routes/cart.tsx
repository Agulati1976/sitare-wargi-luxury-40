import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { useCart, formatINR } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Sitare Wargi" }, { name: "description", content: "Review your bag and proceed to checkout." }] }),
  component: CartPage,
});

function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart();
  const shipping = total >= 1499 || total === 0 ? 0 : 99;
  const grand = total + shipping;

  return (
    <SiteLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-heading text-4xl sm:text-5xl mb-2">Your Bag</h1>
        <p className="text-sm text-muted-foreground mb-10">{items.length} {items.length === 1 ? "item" : "items"}</p>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
            <h2 className="font-heading text-2xl mb-2">Your bag is empty</h2>
            <p className="text-sm text-muted-foreground mb-6">Discover something beautiful from our collection</p>
            <Link to="/shop" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 divide-y divide-border border-y border-border">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 py-6">
                  <Link to="/product/$slug" params={{ slug: item.slug }} className="h-32 w-24 bg-muted overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-sm">{item.name}</h3>
                        {item.size && <p className="text-xs text-muted-foreground mt-1">Size: {item.size}</p>}
                      </div>
                      <button onClick={() => removeItem(item.id)} aria-label="Remove" className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-auto">
                      <div className="inline-flex items-center border border-border">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-9 w-9 hover:bg-muted"><Minus className="h-3 w-3 mx-auto" /></button>
                        <span className="w-10 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-9 w-9 hover:bg-muted"><Plus className="h-3 w-3 mx-auto" /></button>
                      </div>
                      <p className="font-semibold text-sm">{formatINR(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-blush p-8 h-fit">
              <h2 className="font-heading text-2xl mb-6">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(total)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
                <div className="pt-3 border-t border-border flex justify-between text-base font-semibold">
                  <span>Total</span><span>{formatINR(grand)}</span>
                </div>
              </div>
              <button className="mt-6 w-full bg-primary text-primary-foreground py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors">
                Checkout (Coming Soon)
              </button>
              <p className="text-xs text-muted-foreground text-center mt-4">Payment integration coming in next phase</p>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
