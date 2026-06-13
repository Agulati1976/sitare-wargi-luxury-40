import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import productStrawberry from "@/assets/product-strawberry.jpg.asset.json";
import productNavy from "@/assets/product-navy-floral.jpg.asset.json";
import productPink from "@/assets/product-pink-leaf.jpg.asset.json";
import productBlue from "@/assets/product-blue-embroidered.jpg.asset.json";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop All — Sitare Wargi" },
      { name: "description", content: "Browse the full Sitare Wargi collection of premium ethnic wear — suits, co-ord sets, sarees, dresses, kurtis and dupattas." },
      { property: "og:title", content: "Shop — Sitare Wargi" },
      { property: "og:description", content: "Browse premium Indian ethnic wear." },
    ],
    links: [{ rel: "canonical", href: "/shop" }],
  }),
  component: ShopPage,
});

const SAMPLES: ProductCardData[] = [
  { id: "s1", name: "Strawberry Embroidered Set", slug: "strawberry-shirt-set", price: 2499, compare_at_price: 3499, images: [productStrawberry.url] },
  { id: "s2", name: "Navy Floral Co-ord Set", slug: "navy-floral-coord", price: 2899, compare_at_price: 3999, images: [productNavy.url] },
  { id: "s3", name: "Pink Leaf Lounge Set", slug: "pink-leaf-set", price: 2299, compare_at_price: 3199, images: [productPink.url] },
  { id: "s4", name: "Powder Blue Embroidered Shirt", slug: "blue-embroidered-shirt", price: 1999, compare_at_price: 2799, images: [productBlue.url] },
];

function ShopPage() {
  const { data } = useQuery({
    queryKey: ["shop-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, slug, price, compare_at_price, images")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const products = (data && data.length > 0
    ? data.map((p) => ({ ...p, images: p.images?.length ? p.images : [productStrawberry.url] }))
    : SAMPLES) as ProductCardData[];

  return (
    <SiteLayout>
      <div className="bg-blush py-14 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">All Collections</p>
        <h1 className="font-heading text-5xl sm:text-6xl">The Edit</h1>
        <p className="mt-3 text-sm text-muted-foreground">Every piece, handpicked for you</p>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </SiteLayout>
  );
}
