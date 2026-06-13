import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import productStrawberry from "@/assets/product-strawberry.jpg.asset.json";
import productNavy from "@/assets/product-navy-floral.jpg.asset.json";
import productPink from "@/assets/product-pink-leaf.jpg.asset.json";
import productBlue from "@/assets/product-blue-embroidered.jpg.asset.json";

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

const SAMPLES: ProductCardData[] = [
  { id: "s1", name: "Strawberry Embroidered Set", slug: "strawberry-shirt-set", price: 2499, compare_at_price: 3499, images: [productStrawberry.url] },
  { id: "s2", name: "Navy Floral Co-ord Set", slug: "navy-floral-coord", price: 2899, compare_at_price: 3999, images: [productNavy.url] },
  { id: "s3", name: "Pink Leaf Lounge Set", slug: "pink-leaf-set", price: 2299, compare_at_price: 3199, images: [productPink.url] },
  { id: "s4", name: "Powder Blue Embroidered Shirt", slug: "blue-embroidered-shirt", price: 1999, compare_at_price: 2799, images: [productBlue.url] },
];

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

  const items = ((products && products.length > 0)
    ? products.map((p) => ({ ...p, images: p.images?.length ? p.images : [productStrawberry.url] }))
    : SAMPLES) as ProductCardData[];

  const title = category?.name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase());

  return (
    <SiteLayout>
      <div className="bg-blush py-14 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Collection</p>
        <h1 className="font-heading text-5xl sm:text-6xl">{title}</h1>
        {category?.description && <p className="mt-3 text-sm text-muted-foreground max-w-xl mx-auto">{category.description}</p>}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </SiteLayout>
  );
}
