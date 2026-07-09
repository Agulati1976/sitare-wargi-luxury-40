import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Heart,
  ShoppingBag,
  Truck,
  RefreshCw,
  ShieldCheck,
  Minus,
  Plus,
  BadgeCheck,
  Award,
  PackageCheck,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard, PRODUCT_IMAGE_FALLBACK, handleProductImageError, type ProductCardData } from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatINR } from "@/lib/cart";
import { notify } from "@/lib/notify";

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

type Tab = "about" | "shipping" | "fabric";

function ProductPage() {
  const { slug } = Route.useParams();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string>("");
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState<Tab>("about");

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: related } = useQuery({
    queryKey: ["related-products", product?.category_id, product?.id],
    enabled: !!product?.id,
    queryFn: async () => {
      const q = supabase
        .from("products")
        .select("id, name, slug, price, compare_at_price, images")
        .eq("is_active", true)
        .neq("id", product!.id)
        .limit(10);
      if (product?.category_id) q.eq("category_id", product.category_id);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as ProductCardData[];
    },
  });

  const display = product;
  const images = (display?.images?.length ? display.images : [PRODUCT_IMAGE_FALLBACK]) as string[];
  const sizes = (display?.sizes?.length ? display.sizes : []) as string[];

  const handleAdd = () => {
    if (!display) return;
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

  if (isLoading)
    return (
      <SiteLayout>
        <div className="py-32 text-center text-muted-foreground">Loading…</div>
      </SiteLayout>
    );

  if (!display)
    return (
      <SiteLayout>
        <div className="py-32 text-center">
          <h1 className="font-heading text-3xl mb-3">Product not found</h1>
          <p className="text-muted-foreground mb-6">This product is no longer available.</p>
          <Link to="/shop" className="inline-flex border border-foreground px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors">
            Shop All
          </Link>
        </div>
      </SiteLayout>
    );

  const discount = display.compare_at_price
    ? Math.round(((Number(display.compare_at_price) - Number(display.price)) / Number(display.compare_at_price)) * 100)
    : 0;

  return (
    <SiteLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 overflow-hidden">
        <div className="text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-primary">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{display.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 min-w-0 items-start">
          {/* Gallery */}
          <div className="min-w-0" style={{ marginTop: "5px" }}>
            <div className="flex flex-col-reverse lg:flex-row lg:items-start gap-3 min-w-0 lg:sticky lg:top-24">
              {images.length > 1 && (
                <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[600px] lg:w-20 shrink-0">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIdx(i)}
                      className={`h-20 w-20 shrink-0 overflow-hidden bg-muted ${imgIdx === i ? "ring-2 ring-primary" : "ring-1 ring-border"}`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex-1 aspect-[3/4] bg-muted overflow-hidden min-w-0">
                <img src={images[imgIdx]} alt={display.name} loading="eager" decoding="async" onError={(e) => { handleProductImageError(e.currentTarget); }} className="h-full w-full object-cover" />
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl leading-tight break-words">{display.name}</h1>
            <div className="mt-4 flex items-baseline flex-wrap gap-3">
              <span className="text-2xl font-semibold">{formatINR(Number(display.price))}</span>
              {display.compare_at_price && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatINR(Number(display.compare_at_price))}
                  </span>
                  <span className="text-sm text-primary font-medium">{discount}% OFF</span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes. Free Shipping across India.</p>

            <div className="mt-5 border-y border-border py-4 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary shrink-0" /> Authentic & Quality Assured
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-primary shrink-0" /> 100% money back guarantee
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-primary shrink-0" /> Free Shipping & Easy Returns
              </div>
            </div>

            {sizes.length > 0 && (
              <div className="mt-6">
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

            <div className="mt-6">
              <p className="text-xs tracking-[0.2em] uppercase font-medium mb-3">Quantity</p>
              <div className="inline-flex items-center border border-border">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-11 w-11 hover:bg-muted">
                  <Minus className="h-3 w-3 mx-auto" />
                </button>
                <span className="w-12 text-center text-sm">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="h-11 w-11 hover:bg-muted">
                  <Plus className="h-3 w-3 mx-auto" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAdd}
                className="flex-1 border-2 border-foreground text-foreground py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-foreground hover:text-background transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </button>
              <button
                onClick={handleAdd}
                className="flex-1 bg-foreground text-background py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-primary transition-colors"
              >
                Buy It Now
              </button>
              <button
                aria-label="Wishlist"
                className="h-14 w-14 border border-border flex items-center justify-center hover:border-primary hover:text-primary shrink-0"
              >
                <Heart className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 bg-blush/60 border border-primary/20 rounded-md p-4 flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center text-sm shrink-0">
                %
              </div>
              <p className="text-sm">
                <span className="text-muted-foreground">Also Get</span>{" "}
                <span className="font-semibold">EXTRA INSTANT ₹200 OFF</span> on Prepaid orders.
              </p>
            </div>

            {/* Tabs */}
            <div className="mt-8 min-w-0">
              <div className="flex gap-6 border-b border-border">
                {(
                  [
                    ["about", "About"],
                    ["shipping", "Shipping"],
                    ["fabric", "Fabric"],
                  ] as [Tab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`py-3 text-xs tracking-[0.2em] uppercase font-medium border-b-2 -mb-px transition-colors ${tab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="bg-muted/30 p-5 text-sm min-w-0 overflow-hidden">
                {tab === "about" &&
                  (display.description ? (
                    <div
                      className="prose-like text-muted-foreground leading-relaxed max-w-full"
                      dangerouslySetInnerHTML={{ __html: display.description }}
                    />
                  ) : (
                    <p className="text-muted-foreground">No description available.</p>
                  ))}
                {tab === "shipping" && (
                  <ul className="space-y-2 text-muted-foreground leading-relaxed">
                    <li>• Free shipping across India on all orders.</li>
                    <li>• Standard delivery in 3–5 business days.</li>
                    <li>• Cash on Delivery available.</li>
                    <li>• Easy 7-day returns from delivery date.</li>
                  </ul>
                )}
                {tab === "fabric" && (
                  <div className="space-y-3 text-muted-foreground leading-relaxed">
                    {display.fabric && (
                      <p>
                        <span className="text-foreground font-medium">Fabric:</span> {display.fabric}
                      </p>
                    )}
                    {display.care_instructions && (
                      <p>
                        <span className="text-foreground font-medium">Care:</span> {display.care_instructions}
                      </p>
                    )}
                    {!display.fabric && !display.care_instructions && <p>Fabric and care details coming soon.</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Safety / Trust band */}
        <div className="mt-14 bg-blush/60 rounded-lg p-6 sm:p-8">
          <p className="text-center text-xs tracking-[0.3em] uppercase text-foreground/80 mb-6">
            Your Safety Is Our Priority
          </p>
          <div className="grid grid-cols-3 divide-x divide-primary/20 text-center text-xs sm:text-sm">
            <div className="px-2">
              <RefreshCw className="h-7 w-7 mx-auto mb-2 text-primary" />
              Easy Returns
            </div>
            <div className="px-2">
              <Truck className="h-7 w-7 mx-auto mb-2 text-primary" />
              No Contact Delivery
            </div>
            <div className="px-2">
              <ShieldCheck className="h-7 w-7 mx-auto mb-2 text-primary" />
              Safe & Clean Packaging
            </div>
          </div>
        </div>

        {/* Related products */}
        {related && related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-heading text-3xl sm:text-4xl text-center text-primary mb-8">You May Also Love!</h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3">
              {related.slice(0, 10).map((p) => (
                <ProductCard
                  key={p.id}
                  product={{ ...p, images: p.images?.length ? p.images : [PRODUCT_IMAGE_FALLBACK] }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
