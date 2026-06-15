import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { notify } from "@/lib/notify";
import { listCategoriesAdmin, upsertCategory, deleteCategory } from "@/lib/admin/categories.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/categories")({
  component: CategoriesPage,
});

type Form = { id?: string; name: string; slug: string; description: string; image_url: string; display_order: number };

function CategoriesPage() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listCategoriesAdmin);
  const save = useServerFn(upsertCategory);
  const del = useServerFn(deleteCategory);

  const [form, setForm] = useState<Form>({ name: "", slug: "", description: "", image_url: "", display_order: 0 });
  const [uploading, setUploading] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => fetchList(),
  });

  const saveMut = useMutation({
    mutationFn: () => save({ data: {
      id: form.id,
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || null,
      image_url: form.image_url || null,
      display_order: form.display_order,
    } }),
    onSuccess: () => {
      notify.success(form.id ? "Updated" : "Created");
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      setForm({ name: "", slug: "", description: "", image_url: "", display_order: 0 });
    },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      notify.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  async function handleImage(f: File | null) {
    if (!f) return;
    setUploading(true);
    try {
      const ext = f.name.split(".").pop();
      const path = `categories/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, f);
      if (error) throw error;
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setForm({ ...form, image_url: data.publicUrl });
    } catch (e: any) {
      notify.error("Something went wrong", e.message);
    } finally { setUploading(false); }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <h1 className="font-heading text-3xl">Categories</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-background rounded-lg border border-border p-5">
          <h2 className="font-medium mb-4">{form.id ? "Edit category" : "Add category"}</h2>
          <form onSubmit={(e) => { e.preventDefault(); saveMut.mutate(); }} className="space-y-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Slug</label>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input" placeholder="Auto-generated if blank" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Display order</label>
              <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} className="input w-32" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">Image</label>
              {form.image_url && (
                <div className="mb-2 h-24 w-24 rounded overflow-hidden bg-muted">
                  <img src={form.image_url} alt="" className="h-full w-full object-cover" />
                </div>
              )}
              <label className="border-2 border-dashed border-border p-4 text-center cursor-pointer block hover:border-primary rounded-md">
                <Upload className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                <span className="text-xs text-muted-foreground">{uploading ? "Uploading…" : "Upload image"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImage(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={saveMut.isPending} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-xs uppercase tracking-wider font-medium disabled:opacity-60">
                {form.id ? "Save" : "Create"}
              </button>
              {form.id && (
                <button type="button" onClick={() => setForm({ name: "", slug: "", description: "", image_url: "", display_order: 0 })} className="px-4 py-2 rounded-md text-xs uppercase tracking-wider border border-border">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="bg-background rounded-lg border border-border">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-medium">All categories ({categories?.length ?? 0})</h2>
          </div>
          <ul className="divide-y divide-border">
            {(categories ?? []).map((c: any) => (
              <li key={c.id} className="p-4 flex items-center gap-3">
                <div className="h-12 w-12 bg-muted rounded overflow-hidden flex-shrink-0">
                  {c.image_url && <img src={c.image_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{c.name}</div>
                  <div className="text-xs text-muted-foreground truncate">/{c.slug} · order {c.display_order}</div>
                </div>
                <button onClick={() => setForm({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", image_url: c.image_url ?? "", display_order: c.display_order })} className="text-xs text-primary hover:underline">Edit</button>
                <button onClick={() => { if (confirm("Delete this category?")) delMut.mutate(c.id); }} className="text-muted-foreground hover:text-destructive p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
            {(categories ?? []).length === 0 && (
              <li className="p-6 text-center text-sm text-muted-foreground">No categories yet</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
