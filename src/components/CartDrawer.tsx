import { Link } from "@tanstack/react-router";
import { Minus, Plus, X, ShoppingBag, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useCart, formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/cart";

export function CartDrawer() {
  const { items, isOpen, setOpen, closeCart, updateQuantity, removeItem, total, count } = useCart();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);
  const freeShip = remaining === 0 && total > 0;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col gap-0 bg-background">
        <SheetHeader className="px-5 py-4 border-b border-border space-y-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-[13px] tracking-[0.2em] uppercase font-semibold">
              Your Bag {count > 0 && <span className="text-muted-foreground font-normal">({count})</span>}
            </SheetTitle>
          </div>
        </SheetHeader>

        {/* Free shipping progress */}
        <div className="px-5 py-4 border-b border-border bg-muted/30">
          {total === 0 ? (
            <p className="text-xs text-muted-foreground tracking-wide">
              Add {formatINR(FREE_SHIPPING_THRESHOLD)} to unlock <span className="font-semibold text-foreground">FREE delivery</span>
            </p>
          ) : freeShip ? (
            <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" /> Congrats! You've unlocked FREE delivery
            </p>
          ) : (
            <p className="text-xs text-foreground/80 tracking-wide">
              You're <span className="font-semibold">{formatINR(remaining)}</span> away from <span className="font-semibold">FREE delivery</span>
            </p>
          )}
          <Progress value={progress} className="h-1.5 mt-2" />
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center px-6 py-20 gap-3">
              <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">Your bag is empty</p>
              <p className="text-xs text-muted-foreground max-w-[240px]">Discover our handpicked ethnic wear and add your favourites to bag.</p>
              <Button onClick={closeCart} className="mt-3 rounded-none tracking-[0.15em] uppercase text-xs px-6">Continue Shopping</Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 p-5">
                  <Link to="/product/$slug" params={{ slug: item.slug }} onClick={closeCart} className="shrink-0">
                    <img src={item.image} alt={item.name} className="h-24 w-20 object-cover bg-muted" />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to="/product/$slug"
                        params={{ slug: item.slug }}
                        onClick={closeCart}
                        className="text-[13px] font-medium leading-snug line-clamp-2 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button onClick={() => removeItem(item.id)} aria-label="Remove" className="text-muted-foreground hover:text-foreground">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {(item.size || item.variantLabel) && (
                      <p className="text-[11px] text-muted-foreground mt-1 tracking-wide uppercase">
                        {item.variantLabel ?? `Size ${item.size}`}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-auto pt-2">
                      <div className="inline-flex items-center border border-border">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-7 w-7 flex items-center justify-center hover:bg-muted"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-7 w-7 flex items-center justify-center hover:bg-muted"
                          aria-label="Increase"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-background">
            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 px-5 pt-4 text-[10px] text-muted-foreground tracking-wider uppercase">
              <div className="flex flex-col items-center gap-1 text-center">
                <Truck className="h-3.5 w-3.5" />
                <span>Free over {formatINR(FREE_SHIPPING_THRESHOLD)}</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-center">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Easy Returns</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-center">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Secure Checkout</span>
              </div>
            </div>

            <div className="px-5 py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatINR(total)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Delivery</span>
                <span className={freeShip ? "text-emerald-700 font-medium" : ""}>{freeShip ? "FREE" : "Calculated at checkout"}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-sm font-semibold tracking-wide uppercase">Total</span>
                <span className="text-base font-bold">{formatINR(total)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button asChild variant="outline" className="rounded-none tracking-[0.12em] uppercase text-[11px] h-11">
                  <Link to="/cart" onClick={closeCart}>View Bag</Link>
                </Button>
                <Button asChild className="rounded-none tracking-[0.12em] uppercase text-[11px] h-11 bg-foreground text-background hover:bg-foreground/90">
                  <Link to="/checkout" onClick={closeCart}>Checkout</Link>
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground text-center tracking-wider">Taxes included. Shipping calculated at checkout.</p>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
