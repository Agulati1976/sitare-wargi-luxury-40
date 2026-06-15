import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { notify } from "@/lib/notify";
import { ProductEditor, emptyForm, type ProductFormValue } from "@/components/admin/ProductEditor";
import { upsertProduct } from "@/lib/admin/products.functions";
import { listCategoriesAdmin } from "@/lib/admin/categories.functions";

export const Route = createFileRoute("/admin/products/new")({
  component: NewProductPage,
});

function NewProductPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const save = useServerFn(upsertProduct);
  const fetchCats = useServerFn(listCategoriesAdmin);

  const [value, setValue] = useState<ProductFormValue>(() => emptyForm());

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => fetchCats(),
  });

  const mut = useMutation({
    mutationFn: async () => {
      const payload = serialize(value);
      return await save({ data: payload as any });
    },
    onSuccess: (r) => {
      notify.success("Product created");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      navigate({ to: "/admin/products/$id", params: { id: r.id } });
    },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
      <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="h-4 w-4" /> Back to products
      </Link>
      <h1 className="font-heading text-3xl mb-6">New product</h1>
      <ProductEditor
        value={value}
        onChange={setValue}
        onSubmit={() => mut.mutate()}
        saving={mut.isPending}
        categories={(categories ?? []).map((c: any) => ({ id: c.id, name: c.name }))}
        submitLabel="Create product"
      />
    </div>
  );
}

function serialize(v: ProductFormValue) {
  return {
    name: v.name,
    slug: v.slug || undefined,
    description: v.description || null,
    price: typeof v.price === "number" ? v.price : 0,
    compare_at_price: typeof v.compare_at_price === "number" ? v.compare_at_price : null,
    sku: v.sku || null,
    stock: v.stock,
    track_inventory: v.track_inventory,
    category_id: v.category_id || null,
    images: v.images,
    fabric: v.fabric || null,
    care_instructions: v.care_instructions || null,
    tags: v.tags,
    meta_title: v.meta_title || null,
    meta_description: v.meta_description || null,
    status: v.status,
    is_featured: v.is_featured,
    is_new_arrival: v.is_new_arrival,
    is_bestseller: v.is_bestseller,
    options: v.options
      .filter((o) => o.name.trim() && o.values.length > 0)
      .map((o) => ({ name: o.name.trim(), values: o.values })),
    variants: v.variants.map((vr) => ({
      combination: vr.combination,
      sku: vr.sku || null,
      price: typeof vr.price === "number" ? vr.price : 0,
      compare_at_price: typeof vr.compare_at_price === "number" ? vr.compare_at_price : null,
      stock: vr.stock,
      image_url: vr.image_url,
      is_active: vr.is_active,
    })),
  };
}
