import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/shop/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      meta: [
        { title: `${name} — Sitare Wargi` },
        { name: "description", content: `Shop premium ${name.toLowerCase()} at Sitare Wargi. Luxury Indian ethnic wear handcrafted for the modern woman.` },
        { property: "og:title", content: `${name} — Sitare Wargi` },
        { property: "og:description", content: `Shop premium ${name.toLowerCase()} at Sitare Wargi.` },
      ],
      links: [{ rel: "canonical", href: `/shop/${params.slug}` }],
    };
  },
  component: CategoryPage,
});

const SIZES_ATTR = "(max-width: 768px) 50vw, 20vw";

function CategoryPage() {
  const { slug } = Route.useParams();

  const { data: category } = useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").eq("slug", slug).maybeSingle();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["category-products", slug],
    queryFn: async () => {
      if (!category?.id) return [];
      const { data, error } = await supabase
        .from("products")
        .select("id, name, slug, price, compare_at_price, images")
        .eq("is_active", true)
        .eq("category_id", category.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!category?.id,
  });

  const items = (products ?? []) as ProductCardData[];

  const title = category?.name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase());

  return (
    <>
      <div className="bg-blush py-14 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Collection</p>
        <h1 className="font-heading text-5xl sm:text-6xl">{title}</h1>
        {category?.description && <p className="mt-3 text-sm text-muted-foreground max-w-xl mx-auto">{category.description}</p>}
      </div>
      <div className="w-full px-2 sm:px-3 lg:px-4 py-8">
        {items.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">No products in this collection yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
