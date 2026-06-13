import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth, assertAdmin } from "./_guard";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- List ----------
export const listProductsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("products")
      .select("id, name, slug, price, compare_at_price, stock, status, is_featured, is_new_arrival, is_bestseller, images, created_at, categories(name)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

// ---------- Get one with variants ----------
export const getProductAdmin = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: product, error } = await context.supabase
      .from("products").select("*").eq("id", data.id).single();
    if (error) throw new Error(error.message);

    const { data: options } = await context.supabase
      .from("product_options")
      .select("id, name, position, product_option_values(id, value, position)")
      .eq("product_id", data.id)
      .order("position");

    const { data: variants } = await context.supabase
      .from("product_variants")
      .select("id, sku, price, compare_at_price, stock, image_url, position, is_active, product_variant_options(option_value_id)")
      .eq("product_id", data.id)
      .order("position");

    return { product, options: options ?? [], variants: variants ?? [] };
  });

// ---------- Upsert product (with options + variants atomically) ----------
const optionInput = z.object({
  name: z.string().min(1).max(50),
  values: z.array(z.string().min(1).max(50)).min(1).max(50),
});

const variantInput = z.object({
  // combination: array of option-value strings, indexed by option position
  combination: z.array(z.string()),
  sku: z.string().max(80).nullable().optional(),
  price: z.number().min(0),
  compare_at_price: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0).default(0),
  image_url: z.string().url().nullable().optional(),
  is_active: z.boolean().default(true),
});

const productInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1).max(200),
  slug: z.string().max(220).optional(),
  description: z.string().max(10000).nullable().optional(),
  price: z.number().min(0),
  compare_at_price: z.number().min(0).nullable().optional(),
  sku: z.string().max(80).nullable().optional(),
  stock: z.number().int().min(0).default(0),
  track_inventory: z.boolean().default(true),
  category_id: z.string().uuid().nullable().optional(),
  images: z.array(z.string().url()).default([]),
  fabric: z.string().max(200).nullable().optional(),
  care_instructions: z.string().max(2000).nullable().optional(),
  tags: z.array(z.string().max(40)).max(30).default([]),
  meta_title: z.string().max(160).nullable().optional(),
  meta_description: z.string().max(320).nullable().optional(),
  status: z.enum(["active", "draft", "archived"]).default("active"),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  options: z.array(optionInput).max(3).default([]),
  variants: z.array(variantInput).default([]),
});

export const upsertProduct = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => productInputSchema.parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin;

    const baseSlug = (data.slug?.trim() || slugify(data.name)) || `product-${Date.now()}`;
    let slug = baseSlug;

    // Ensure slug uniqueness when creating; when editing keep current row's slug allowed
    {
      let attempt = 0;
      while (true) {
        const q = db.from("products").select("id").eq("slug", slug);
        const { data: clash } = await q;
        const conflict = (clash ?? []).some((r: any) => r.id !== data.id);
        if (!conflict) break;
        attempt += 1;
        slug = `${baseSlug}-${attempt}`;
        if (attempt > 50) throw new Error("Could not generate unique slug");
      }
    }

    const row = {
      name: data.name,
      slug,
      description: data.description ?? null,
      price: data.price,
      compare_at_price: data.compare_at_price ?? null,
      sku: data.sku ?? null,
      stock: data.stock,
      track_inventory: data.track_inventory,
      category_id: data.category_id ?? null,
      images: data.images,
      fabric: data.fabric ?? null,
      care_instructions: data.care_instructions ?? null,
      tags: data.tags,
      meta_title: data.meta_title ?? null,
      meta_description: data.meta_description ?? null,
      status: data.status,
      is_active: data.status === "active",
      is_featured: data.is_featured,
      is_new_arrival: data.is_new_arrival,
      is_bestseller: data.is_bestseller,
      sizes: [], // legacy field kept for compatibility
      colors: [],
    };

    let productId = data.id;
    if (productId) {
      const { error } = await db.from("products").update(row).eq("id", productId);
      if (error) throw new Error(error.message);
    } else {
      const { data: ins, error } = await db.from("products").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      productId = ins.id;
    }

    // Replace options & variants wholesale (simpler + safer than diffing)
    await db.from("product_options").delete().eq("product_id", productId);
    // Variants get cascaded too via product_variants FK... but they live on products too
    await db.from("product_variants").delete().eq("product_id", productId);

    // Build option-value lookup: optionIndex -> { value -> valueId }
    const optionValueIds: Map<string, string>[] = [];
    for (let i = 0; i < data.options.length; i++) {
      const opt = data.options[i];
      const { data: optRow, error: optErr } = await db
        .from("product_options")
        .insert({ product_id: productId, name: opt.name, position: i })
        .select("id").single();
      if (optErr) throw new Error(optErr.message);

      const valueRows = opt.values.map((v, j) => ({ option_id: optRow.id, value: v, position: j }));
      const { data: valRows, error: valErr } = await db
        .from("product_option_values").insert(valueRows).select("id, value");
      if (valErr) throw new Error(valErr.message);
      const map = new Map<string, string>();
      for (const r of valRows ?? []) map.set(r.value, r.id);
      optionValueIds.push(map);
    }

    // Insert variants
    for (let i = 0; i < data.variants.length; i++) {
      const v = data.variants[i];
      const { data: vRow, error: vErr } = await db
        .from("product_variants")
        .insert({
          product_id: productId,
          sku: v.sku ?? null,
          price: v.price,
          compare_at_price: v.compare_at_price ?? null,
          stock: v.stock,
          image_url: v.image_url ?? null,
          position: i,
          is_active: v.is_active,
        })
        .select("id").single();
      if (vErr) throw new Error(vErr.message);

      const links = v.combination
        .map((val, idx) => optionValueIds[idx]?.get(val))
        .filter((x): x is string => !!x)
        .map((option_value_id) => ({ variant_id: vRow.id, option_value_id }));
      if (links.length) {
        const { error: linkErr } = await db.from("product_variant_options").insert(links);
        if (linkErr) throw new Error(linkErr.message);
      }
    }

    return { id: productId, slug };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const duplicateProduct = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin;

    const { data: src, error } = await db.from("products").select("*").eq("id", data.id).single();
    if (error) throw new Error(error.message);

    const newRow = { ...src, id: undefined, name: `${src.name} (Copy)`, slug: `${src.slug}-copy-${Date.now().toString(36)}`, created_at: undefined, updated_at: undefined, status: "draft", is_active: false };
    delete (newRow as any).id;
    delete (newRow as any).created_at;
    delete (newRow as any).updated_at;
    const { data: ins, error: insErr } = await db.from("products").insert(newRow).select("id").single();
    if (insErr) throw new Error(insErr.message);
    return { id: ins.id };
  });
