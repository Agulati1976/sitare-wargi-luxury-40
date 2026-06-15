import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Upload, X, GripVertical, Image as ImageIcon, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { notify } from "@/lib/notify";
import { uploadProductImage, deleteProductImage, filenameFromUrl, listProductImages, type MediaImage } from "@/utils/imageUpload";
import { RichTextEditor } from "./RichTextEditor";


export type EditorOption = { name: string; values: string[] };
export type EditorVariant = {
  combination: string[];
  sku: string;
  price: number | "";
  compare_at_price: number | "" | null;
  stock: number;
  image_url: string | null;
  is_active: boolean;
};

export type ProductFormValue = {
  name: string;
  slug: string;
  description: string;
  price: number | "";
  compare_at_price: number | "" | null;
  sku: string;
  stock: number;
  track_inventory: boolean;
  category_id: string;
  images: string[];
  fabric: string;
  care_instructions: string;
  tags: string[];
  meta_title: string;
  meta_description: string;
  status: "active" | "draft" | "archived";
  is_featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  options: EditorOption[];
  variants: EditorVariant[];
};

export function emptyForm(): ProductFormValue {
  return {
    name: "",
    slug: "",
    description: "",
    price: "",
    compare_at_price: "",
    sku: "",
    stock: 0,
    track_inventory: true,
    category_id: "",
    images: [],
    fabric: "",
    care_instructions: "",
    tags: [],
    meta_title: "",
    meta_description: "",
    status: "active",
    is_featured: false,
    is_new_arrival: true,
    is_bestseller: false,
    options: [],
    variants: [],
  };
}

// Generate all combinations of option values
function generateCombinations(options: EditorOption[]): string[][] {
  if (options.length === 0) return [];
  return options.reduce<string[][]>(
    (acc, opt) => acc.flatMap((combo) => opt.values.map((v) => [...combo, v])),
    [[]]
  );
}

export function ProductEditor({
  value,
  onChange,
  onSubmit,
  saving,
  categories,
  submitLabel = "Save product",
}: {
  value: ProductFormValue;
  onChange: (v: ProductFormValue) => void;
  onSubmit: () => void;
  saving: boolean;
  categories: { id: string; name: string }[];
  submitLabel?: string;
}) {
  const set = <K extends keyof ProductFormValue>(k: K, v: ProductFormValue[K]) =>
    onChange({ ...value, [k]: v });

  // Auto-regenerate variants when options change
  const combos = useMemo(() => generateCombinations(value.options), [value.options]);

  useEffect(() => {
    if (value.options.length === 0) return;
    if (combos.length === 0) return;
    // Sync variants: keep existing data when combo matches, add new
    const map = new Map<string, EditorVariant>();
    for (const v of value.variants) map.set(v.combination.join("¦"), v);
    const next: EditorVariant[] = combos.map((c) => {
      const existing = map.get(c.join("¦"));
      if (existing) return { ...existing, combination: c };
      return {
        combination: c,
        sku: "",
        price: value.price || 0,
        compare_at_price: value.compare_at_price ?? null,
        stock: 0,
        image_url: null,
        is_active: true,
      };
    });
    // Only update if different to avoid loop
    if (
      next.length !== value.variants.length ||
      next.some((n, i) => n.combination.join("¦") !== value.variants[i]?.combination.join("¦"))
    ) {
      onChange({ ...value, variants: next });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combos.length, value.options.map((o) => `${o.name}:${o.values.join(",")}`).join("|")]);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      className="grid lg:grid-cols-3 gap-6"
    >
      {/* Left column */}
      <div className="lg:col-span-2 space-y-6">
        <Card title="Basic information">
          <Field label="Title *">
            <input required value={value.name} onChange={(e) => set("name", e.target.value)} className="input" placeholder="e.g. Strawberry Embroidered Co-ord Set" />
          </Field>
          <Field label="Description">
            <RichTextEditor
              value={value.description}
              onChange={(html) => set("description", html)}
              placeholder="Tell customers about this product…"
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Fabric">
              <input value={value.fabric} onChange={(e) => set("fabric", e.target.value)} className="input" placeholder="e.g. Pure cotton" />
            </Field>
            <Field label="Care instructions">
              <input value={value.care_instructions} onChange={(e) => set("care_instructions", e.target.value)} className="input" placeholder="e.g. Dry clean only" />
            </Field>
          </div>
        </Card>

        <Card title="Media">
          <ImageUploader images={value.images} slug={value.slug || value.name} onChange={(imgs) => set("images", imgs)} />
        </Card>

        <Card title="Pricing">
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Price (₹) *">
              <input required type="number" min={0} step="0.01" value={value.price} onChange={(e) => set("price", e.target.value === "" ? "" : Number(e.target.value))} className="input" />
            </Field>
            <Field label="Compare at price (₹)">
              <input type="number" min={0} step="0.01" value={value.compare_at_price ?? ""} onChange={(e) => set("compare_at_price", e.target.value === "" ? null : Number(e.target.value))} className="input" placeholder="Shows as struck-through" />
            </Field>
          </div>
        </Card>

        <Card title="Inventory" subtitle={value.options.length > 0 ? "Managed per variant below" : undefined}>
          {value.options.length === 0 && (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="SKU">
                  <input value={value.sku} onChange={(e) => set("sku", e.target.value)} className="input" />
                </Field>
                <Field label="Stock">
                  <input type="number" min={0} value={value.stock} onChange={(e) => set("stock", Number(e.target.value))} className="input" />
                </Field>
              </div>
              <label className="inline-flex items-center gap-2 text-xs mt-2">
                <input type="checkbox" checked={value.track_inventory} onChange={(e) => set("track_inventory", e.target.checked)} />
                Track inventory
              </label>
            </>
          )}
        </Card>

        <Card title="Variants" subtitle="Add options like Size or Color to create variants">
          <OptionsEditor options={value.options} onChange={(o) => set("options", o)} />
          {value.variants.length > 0 && (
            <VariantsTable
              variants={value.variants}
              options={value.options}
              onChange={(v) => set("variants", v)}
            />
          )}
        </Card>

        <Card title="Search engine listing (SEO)">
          <Field label="URL slug" hint="Auto-generated from title if left blank">
            <input value={value.slug} onChange={(e) => set("slug", e.target.value)} className="input" placeholder="strawberry-embroidered-co-ord" />
          </Field>
          <Field label="Meta title">
            <input value={value.meta_title} onChange={(e) => set("meta_title", e.target.value)} maxLength={160} className="input" />
          </Field>
          <Field label="Meta description">
            <textarea rows={2} maxLength={320} value={value.meta_description} onChange={(e) => set("meta_description", e.target.value)} className="input" />
          </Field>
        </Card>
      </div>

      {/* Right column */}
      <div className="space-y-6">
        <Card title="Status">
          <select value={value.status} onChange={(e) => set("status", e.target.value as any)} className="input">
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </Card>

        <Card title="Organization">
          <Field label="Category">
            <select value={value.category_id} onChange={(e) => set("category_id", e.target.value)} className="input">
              <option value="">— None —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Tags" hint="Comma-separated">
            <input value={value.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} className="input" placeholder="festive, embroidered, cotton" />
          </Field>
        </Card>

        <Card title="Visibility">
          <div className="space-y-2 text-sm">
            {(["is_featured", "is_new_arrival", "is_bestseller"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="checkbox" checked={value[k]} onChange={(e) => set(k, e.target.checked)} />
                {k.replace("is_", "").replace("_", " ")}
              </label>
            ))}
          </div>
        </Card>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-primary text-primary-foreground py-3 text-xs tracking-[0.2em] uppercase font-medium hover:opacity-90 transition disabled:opacity-60 rounded-md"
        >
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="bg-background rounded-lg border border-border">
      <div className="px-5 py-3 border-b border-border">
        <h3 className="font-medium text-sm">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium tracking-wide uppercase block mb-1.5 text-foreground/70">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}

function ImageUploader({
  images,
  slug,
  onChange,
}: {
  images: string[];
  slug: string;
  onChange: (i: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const MAX_IMAGES = 8;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      notify.error("Upload failed", `Maximum ${MAX_IMAGES} images per product`);
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    if (files.length > remaining) {
      notify.info(`Only uploading ${remaining} of ${files.length} files (limit ${MAX_IMAGES})`);
    }

    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of toUpload) {
        const result = await uploadProductImage(file, slug);
        if (result.success) {
          urls.push(result.url);
        } else {
          notify.error("Upload failed", `${file.name}: ${result.error}`);
        }
      }
      if (urls.length > 0) {
        onChange([...images, ...urls]);
        notify.success(`Uploaded ${urls.length} image${urls.length === 1 ? "" : "s"}`);
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(index: number) {
    const url = images[index];
    onChange(images.filter((_, i) => i !== index));
    const filename = filenameFromUrl(url);
    if (filename) {
      deleteProductImage(filename).then((r) => {
        if (!r.success) console.warn("CDN delete failed:", r.error);
      });
    }
  }

  function handleDrop(targetIdx: number) {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      setOverIdx(null);
      return;
    }
    const next = [...images];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
    setDragIdx(null);
    setOverIdx(null);
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <label className="border-2 border-dashed border-border p-6 text-center cursor-pointer block hover:border-primary transition-colors rounded-md">
          <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
          <span className="text-xs text-muted-foreground block">
            {uploading
              ? "Uploading…"
              : `Upload (max 5 MB · up to ${MAX_IMAGES})`}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => setLibraryOpen(true)}
          className="border-2 border-dashed border-border p-6 text-center hover:border-primary transition-colors rounded-md"
        >
          <ImageIcon className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
          <span className="text-xs text-muted-foreground block">Browse media library</span>
        </button>
      </div>
      {images.length > 0 && (
        <>
          <p className="text-[11px] text-muted-foreground mt-3 mb-1.5">Drag to reorder · first image is the cover</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {images.map((url, i) => (
              <div
                key={url}
                draggable
                onDragStart={() => setDragIdx(i)}
                onDragOver={(e) => { e.preventDefault(); setOverIdx(i); }}
                onDragLeave={() => setOverIdx((cur) => (cur === i ? null : cur))}
                onDrop={(e) => { e.preventDefault(); handleDrop(i); }}
                onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                className={`relative group aspect-square bg-muted rounded overflow-hidden cursor-move transition-all ${
                  dragIdx === i ? "opacity-40" : ""
                } ${overIdx === i && dragIdx !== i ? "ring-2 ring-primary" : ""}`}
              >
                <img src={url} alt="" className="h-full w-full object-cover pointer-events-none" />
                <div className="absolute top-1 left-1 flex items-center gap-1">
                  {i === 0 && (
                    <span className="text-[9px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                      Cover
                    </span>
                  )}
                  <span className="text-[9px] bg-black/60 text-white px-1.5 py-0.5 rounded-sm">{i + 1}</span>
                </div>
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                  <GripVertical className="h-5 w-5 text-white drop-shadow" />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(i)}
                  className="absolute top-1 right-1 h-6 w-6 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {libraryOpen && (
        <MediaLibraryModal
          selected={images}
          remaining={MAX_IMAGES - images.length}
          onClose={() => setLibraryOpen(false)}
          onPick={(urls) => {
            onChange([...images, ...urls.filter((u) => !images.includes(u))]);
            setLibraryOpen(false);
          }}
        />
      )}
    </div>
  );
}

function MediaLibraryModal({
  selected,
  remaining,
  onClose,
  onPick,
}: {
  selected: string[];
  remaining: number;
  onClose: () => void;
  onPick: (urls: string[]) => void;
}) {
  const [items, setItems] = useState<MediaImage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    listProductImages().then((r) => {
      if (r.success) setItems(r.images);
      else setError(r.error);
    });
  }, []);

  const filtered = (items ?? []).filter((m) =>
    !query || m.filename.toLowerCase().includes(query.toLowerCase())
  );

  function toggle(url: string) {
    if (selected.includes(url)) return;
    setPicked((cur) => {
      if (cur.includes(url)) return cur.filter((u) => u !== url);
      if (cur.length >= remaining) {
        notify.info(`You can only add ${remaining} more image${remaining === 1 ? "" : "s"}`);
        return cur;
      }
      return [...cur, url];
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-background rounded-lg shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h3 className="font-medium">Media library</h3>
            <p className="text-xs text-muted-foreground">{picked.length} selected · {remaining} slots remaining</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4 border-b border-border">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by filename…"
            className="input"
          />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!items && !error && <p className="text-sm text-muted-foreground">Loading library…</p>}
          {items && filtered.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">No images found.</p>
          )}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {filtered.map((m) => {
              const isSelected = selected.includes(m.url);
              const isPicked = picked.includes(m.url);
              return (
                <button
                  key={m.filename}
                  type="button"
                  onClick={() => toggle(m.url)}
                  disabled={isSelected}
                  className={`relative aspect-square bg-muted rounded overflow-hidden border-2 transition-all ${
                    isSelected ? "border-muted-foreground/30 opacity-50 cursor-not-allowed" :
                    isPicked ? "border-primary" : "border-transparent hover:border-primary/50"
                  }`}
                  title={m.filename}
                >
                  <img src={m.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  {(isSelected || isPicked) && (
                    <div className="absolute top-1 right-1 h-6 w-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}
                  {isSelected && (
                    <span className="absolute bottom-1 left-1 text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded">Added</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 p-4 border-t border-border">
          <button onClick={onClose} className="px-4 py-2 text-sm hover:bg-muted rounded">Cancel</button>
          <button
            onClick={() => onPick(picked)}
            disabled={picked.length === 0}
            className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded disabled:opacity-50"
          >
            Add {picked.length > 0 ? `${picked.length} image${picked.length === 1 ? "" : "s"}` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}


function OptionsEditor({ options, onChange }: { options: EditorOption[]; onChange: (o: EditorOption[]) => void }) {
  return (
    <div className="space-y-3">
      {options.map((opt, i) => (
        <div key={i} className="border border-border rounded-md p-3 space-y-2">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <input
              value={opt.name}
              onChange={(e) => {
                const next = [...options];
                next[i] = { ...next[i], name: e.target.value };
                onChange(next);
              }}
              placeholder="Option name (e.g. Size)"
              className="input flex-1"
            />
            <button type="button" onClick={() => onChange(options.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive p-1">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {opt.values.map((v, j) => (
              <span key={j} className="inline-flex items-center gap-1 bg-muted text-xs px-2.5 py-1 rounded-full">
                {v}
                <button type="button" onClick={() => {
                  const next = [...options];
                  next[i] = { ...next[i], values: opt.values.filter((_, idx) => idx !== j) };
                  onChange(next);
                }} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <input
              placeholder="Add value & press Enter"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = (e.target as HTMLInputElement).value.trim();
                  if (!v) return;
                  const next = [...options];
                  next[i] = { ...next[i], values: [...opt.values, v] };
                  onChange(next);
                  (e.target as HTMLInputElement).value = "";
                }
              }}
              className="input flex-1 min-w-[160px]"
            />
          </div>
        </div>
      ))}
      {options.length < 3 && (
        <button
          type="button"
          onClick={() => onChange([...options, { name: "", values: [] }])}
          className="text-xs inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
        >
          <Plus className="h-3.5 w-3.5" /> Add option
        </button>
      )}
    </div>
  );
}

function VariantsTable({ variants, options, onChange }: { variants: EditorVariant[]; options: EditorOption[]; onChange: (v: EditorVariant[]) => void }) {
  const update = (i: number, patch: Partial<EditorVariant>) => {
    const next = [...variants];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };
  return (
    <div className="mt-4 border border-border rounded-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left p-3 font-medium">Variant</th>
              <th className="text-left p-3 font-medium">SKU</th>
              <th className="text-left p-3 font-medium">Price</th>
              <th className="text-left p-3 font-medium">Stock</th>
              <th className="text-left p-3 font-medium">Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {variants.map((v, i) => (
              <tr key={i}>
                <td className="p-3">
                  <div className="font-medium text-xs">
                    {v.combination.map((val, idx) => `${options[idx]?.name || "Opt"}: ${val}`).join(" / ")}
                  </div>
                </td>
                <td className="p-2"><input value={v.sku} onChange={(e) => update(i, { sku: e.target.value })} className="input !py-1.5 text-xs" /></td>
                <td className="p-2"><input type="number" min={0} step="0.01" value={v.price} onChange={(e) => update(i, { price: e.target.value === "" ? "" : Number(e.target.value) })} className="input !py-1.5 text-xs w-24" /></td>
                <td className="p-2"><input type="number" min={0} value={v.stock} onChange={(e) => update(i, { stock: Number(e.target.value) })} className="input !py-1.5 text-xs w-20" /></td>
                <td className="p-2"><input type="checkbox" checked={v.is_active} onChange={(e) => update(i, { is_active: e.target.checked })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
