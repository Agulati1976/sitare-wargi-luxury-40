import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { notify } from "@/lib/notify";
import { ProductEditor, emptyForm, type ProductFormValue } from "@/components/admin/ProductEditor";
import { upsertProduct, getProductAdmin } from "@/lib/admin/products.functions";
import { listCategoriesAdmin } from "@/lib/admin/categories.functions";

export const Route = createFileRoute("/admin/products/$id")({
  component: EditProductPage,
});

function EditProductPage() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const save = useServerFn(upsertProduct);
  const fetchOne = useServerFn(getProductAdmin);
  const fetchCats = useServerFn(listCategoriesAdmin);

  const [value, setValue] = useState<ProductFormValue>(() => emptyForm());

  const { data, isLoading } = useQuery({
    queryKey: ["admin-product", id],
    queryFn: () => fetchOne({ data: { id } }),
  });
  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => fetchCats(),
  });

  useEffect(() => {
    if (!data) return;
    const { product, options, variants } = data;
    const editorOptions = (options ?? []).map((o: any) => ({
      name: o.name,
      values: (o.product_option_values ?? []).sort((a: any, b: any) => a.position - b.position).map((v: any) => v.value),
    }));
    const valueIdToValue = new Map<string, string>();
    for (const o of options ?? []) for (const v of o.product_option_values ?? []) valueIdToValue.set(v.id, v.value);
    const editorVariants = (variants ?? []).map((v: any) => {
      const combo: string[] = editorOptions.map((opt: any) => {
        const matched = (v.product_variant_options ?? []).map((x: any) => valueIdToValue.get(x.option_value_id)).find((val: string | undefined) => val && opt.values.includes(val));
        return matched ?? "";
      });
      return {
        combination: combo,
        sku: v.sku ?? "",
        price: Number(v.price),
        compare_at_price: v.compare_at_price != null ? Number(v.compare_at_price) : null,
        stock: v.stock,
        image_url: v.image_url,
        is_active: v.is_active,
      };
    });
    setValue({
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      price: Number(product.price),
      compare_at_price: product.compare_at_price != null ? Number(product.compare_at_price) : null,
      sku: product.sku ?? "",
      stock: product.stock,
      track_inventory: product.track_inventory ?? true,
      category_id: product.category_id ?? "",
      images: product.images ?? [],
      fabric: product.fabric ?? "",
      care_instructions: product.care_instructions ?? "",
      tags: product.tags ?? [],
      meta_title: product.meta_title ?? "",
      meta_description: product.meta_description ?? "",
      status: (product.status ?? "active") as any,
      is_featured: product.is_featured,
      is_new_arrival: product.is_new_arrival,
      is_bestseller: product.is_bestseller,
      options: editorOptions,
      variants: editorVariants,
    });
  }, [data]);

  const mut = useMutation({
    mutationFn: async () => {
      const payload = serialize(value, id);
      return await save({ data: payload as any });
    },
    onSuccess: () => {
      notify.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["admin-product", id] });
    },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  if (isLoading) return <div className="p-8 text-muted-foreground">Loading…</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
      <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="h-4 w-4" /> Back to products
      </Link>
      <h1 className="font-heading text-3xl mb-6">{value.name || "Edit product"}</h1>
      <ProductEditor
        value={value}
        onChange={setValue}
        onSubmit={() => mut.mutate()}
        saving={mut.isPending}
        categories={(categories ?? []).map((c: any) => ({ id: c.id, name: c.name }))}
        submitLabel="Save changes"
      />
    </div>
  );
}

function serialize(v: ProductFormValue, id: string) {
  return {
    id,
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
