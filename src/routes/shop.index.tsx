import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/shop/")({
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

function ShopPage() {
  const { data, isPending, isError, refetch } = useQuery({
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

  const products = (data ?? []) as ProductCardData[];

  return (
    <>
      <div className="bg-blush py-14 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">All Collections</p>
        <h1 className="font-heading text-5xl sm:text-6xl">Shop All</h1>
        <p className="mt-3 text-sm text-muted-foreground">Every piece, handpicked for you</p>
      </div>
      <div className="w-full px-2 sm:px-3 lg:px-4 py-8">
        {isPending ? (
          <ProductGridSkeleton count={10} />
        ) : isError ? (
          <p className="text-center text-muted-foreground py-16">
            Couldn't load products.{" "}
            <button onClick={() => refetch()} className="underline">Retry</button>
          </p>
        ) : products.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}

