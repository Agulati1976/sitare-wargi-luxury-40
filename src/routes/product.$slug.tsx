import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Heart, ShoppingBag, Truck, RefreshCw, ShieldCheck, Minus, Plus } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatINR } from "@/lib/cart";
import { notify } from "@/lib/notify";
import productStrawberry from "@/assets/product-strawberry.jpg.asset.json";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Product — Sitare Wargi` },
      { name: "description", content: `Premium Indian ethnic wear from Sitare Wargi.` },
      { property: "og:title", content: `Product — Sitare Wargi` },
    ],
    links: [{ rel: "canonical", href: `/product/${params.slug}` }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string>("");
  const [imgIdx, setImgIdx] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Fallback sample if product not found in DB
  const display = product ?? {
    id: "sample",
    name: "Sample Product — connect via Admin",
    slug,
    description: "This is a placeholder product. Add real products through the Admin panel.",
    price: 2499,
    compare_at_price: 3499,
    images: [productStrawberry.url],
    sizes: ["S", "M", "L", "XL"],
    fabric: "Premium Cotton",
    care_instructions: "Dry clean only. Iron on reverse.",
    stock: 10,
  } as any;

  const images = (display.images?.length ? display.images : [productStrawberry.url]) as string[];
  const sizes = (display.sizes?.length ? display.sizes : ["S", "M", "L", "XL"]) as string[];

  const handleAdd = () => {
    if (sizes.length > 0 && !size) {
      notify.error("Select a size", "Please choose a size before adding to bag.");
      return;
    }
    addItem({
      productId: display.id,
      name: display.name,
      slug: display.slug,
      price: Number(display.price),
      image: images[0],
      size,
      quantity: qty,
    });
    notify.cart(display.name, size);
  };

  if (isLoading) return <SiteLayout><div className="py-32 text-center text-muted-foreground">Loading…</div></SiteLayout>;

  return (
    <SiteLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{display.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div>
            <div className="aspect-[3/4] bg-muted overflow-hidden mb-3">
              <img src={images[imgIdx]} alt={display.name} className="h-full w-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((src, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`h-20 w-20 overflow-hidden ${imgIdx === i ? "ring-2 ring-primary" : "ring-1 ring-border"}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl leading-tight">{display.name}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold">{formatINR(Number(display.price))}</span>
              {display.compare_at_price && (
                <>
                  <span className="text-base text-muted-foreground line-through">{formatINR(Number(display.compare_at_price))}</span>
                  <span className="text-sm text-primary font-medium">
                    {Math.round(((Number(display.compare_at_price) - Number(display.price)) / Number(display.compare_at_price)) * 100)}% OFF
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes</p>

            {sizes.length > 0 && (
              <div className="mt-8">
                <p className="text-xs tracking-[0.2em] uppercase font-medium mb-3">Size</p>
                <div className="flex gap-2 flex-wrap">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`h-11 min-w-[44px] px-3 border text-sm transition-all ${size === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8">
              <p className="text-xs tracking-[0.2em] uppercase font-medium mb-3">Quantity</p>
              <div className="inline-flex items-center border border-border">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-11 w-11 hover:bg-muted"><Minus className="h-3 w-3 mx-auto" /></button>
                <span className="w-12 text-center text-sm">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="h-11 w-11 hover:bg-muted"><Plus className="h-3 w-3 mx-auto" /></button>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button onClick={handleAdd} className="flex-1 bg-foreground text-background py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-primary transition-colors flex items-center justify-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Add to Bag
              </button>
              <button onClick={() => { handleAdd(); }} className="flex-1 bg-primary text-primary-foreground py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors">
                Buy Now
              </button>
              <button aria-label="Wishlist" className="h-14 w-14 border border-border flex items-center justify-center hover:border-primary hover:text-primary">
                <Heart className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 py-6 border-y border-border text-xs text-center">
              <div><Truck className="h-5 w-5 mx-auto text-primary mb-2" />Free Shipping<br /><span className="text-muted-foreground">Above ₹1499</span></div>
              <div><RefreshCw className="h-5 w-5 mx-auto text-primary mb-2" />Easy Returns<br /><span className="text-muted-foreground">7-day window</span></div>
              <div><ShieldCheck className="h-5 w-5 mx-auto text-primary mb-2" />Secure<br /><span className="text-muted-foreground">100% safe</span></div>
            </div>

            <div className="mt-8 space-y-6 text-sm">
              {display.description && (
                <div>
                  <h3 className="font-heading text-lg mb-2">Description</h3>
                  <div
                    className="text-muted-foreground leading-relaxed prose-like"
                    dangerouslySetInnerHTML={{ __html: display.description }}
                  />
                </div>
              )}
              {display.fabric && (
                <div>
                  <h3 className="font-heading text-lg mb-2">Fabric</h3>
                  <p className="text-muted-foreground">{display.fabric}</p>
                </div>
              )}
              {display.care_instructions && (
                <div>
                  <h3 className="font-heading text-lg mb-2">Care Instructions</h3>
                  <p className="text-muted-foreground">{display.care_instructions}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
