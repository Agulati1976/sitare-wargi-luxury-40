import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { claimAdmin, checkIsAdmin } from "@/lib/admin.functions";
import { toast } from "sonner";
import { Plus, Upload, Trash2, LogOut } from "lucide-react";
import logoAsset from "@/assets/logo.png.asset.json";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Sitare Wargi" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function slugify(str: string) {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function AdminPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const claim = useServerFn(claimAdmin);
  const check = useServerFn(checkIsAdmin);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      setSession(data.session);
    });
  }, [navigate]);

  useEffect(() => {
    if (!session) return;
    (async () => {
      try {
        const r = await claim();
        if (r.becameAdmin) toast.success("You're now the admin!");
        const c = await check();
        setIsAdmin(c.isAdmin);
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setChecking(false);
      }
    })();
  }, [session, claim, check]);

  if (!session || checking) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading admin…</div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="font-heading text-3xl mb-3">Not authorized</h1>
          <p className="text-sm text-muted-foreground">Your account doesn't have admin access. Contact the store owner.</p>
        </div>
      </div>
    );
  }

  return <AdminDashboard email={session.user.email} />;
}

function AdminDashboard({ email }: { email: string }) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("display_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*, categories(name)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [form, setForm] = useState({
    name: "",
    price: "",
    compare_at_price: "",
    category_id: "",
    description: "",
    fabric: "",
    care_instructions: "",
    sizes: "S,M,L,XL",
    stock: "10",
    is_featured: false,
    is_new_arrival: true,
    is_bestseller: false,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const createProduct = useMutation({
    mutationFn: async () => {
      setUploading(true);
      // Upload images
      const urls: string[] = [];
      for (const file of files) {
        const ext = file.name.split(".").pop();
        const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage.from("product-images").upload(path, file);
        if (error) throw error;
        const { data } = supabase.storage.from("product-images").getPublicUrl(path);
        urls.push(data.publicUrl);
      }
      const slug = slugify(form.name) + "-" + Date.now().toString(36);
      const { error } = await supabase.from("products").insert({
        name: form.name,
        slug,
        price: Number(form.price),
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        category_id: form.category_id || null,
        description: form.description || null,
        fabric: form.fabric || null,
        care_instructions: form.care_instructions || null,
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        stock: Number(form.stock),
        images: urls,
        is_featured: form.is_featured,
        is_new_arrival: form.is_new_arrival,
        is_bestseller: form.is_bestseller,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Product added!");
      setForm({ ...form, name: "", price: "", compare_at_price: "", description: "", fabric: "", care_instructions: "" });
      setFiles([]);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e: any) => toast.error(e.message),
    onSettled: () => setUploading(false),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Product deleted");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    },
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logoAsset.url} alt="Sitare Wargi" className="h-8" />
            <span className="text-xs tracking-widest uppercase text-muted-foreground">Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground hidden sm:inline">{email}</span>
            <button
              onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}
              className="inline-flex items-center gap-2 text-xs hover:text-primary"
            ><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-5 gap-8">
        {/* Add product form */}
        <div className="lg:col-span-2 bg-background p-6 shadow-card h-fit">
          <h2 className="font-heading text-2xl mb-6 flex items-center gap-2"><Plus className="h-5 w-5" /> Add Product</h2>
          <form
            onSubmit={(e) => { e.preventDefault(); createProduct.mutate(); }}
            className="space-y-4"
          >
            <Field label="Product name *">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (₹) *">
                <input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" />
              </Field>
              <Field label="Compare price (₹)">
                <input type="number" value={form.compare_at_price} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })} className="input" />
              </Field>
            </div>
            <Field label="Category">
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input">
                <option value="">— Select —</option>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Description">
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Sizes (comma)"><input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="input" /></Field>
              <Field label="Stock"><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input" /></Field>
            </div>
            <Field label="Fabric"><input value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="input" /></Field>
            <Field label="Care instructions"><input value={form.care_instructions} onChange={(e) => setForm({ ...form, care_instructions: e.target.value })} className="input" /></Field>

            <Field label="Images">
              <label className="border-2 border-dashed border-border p-6 text-center cursor-pointer block hover:border-primary transition-colors">
                <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
                <span className="text-xs text-muted-foreground">{files.length > 0 ? `${files.length} file(s) selected` : "Click to upload images"}</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
              </label>
            </Field>

            <div className="flex flex-wrap gap-4 text-xs">
              {(["is_new_arrival", "is_bestseller", "is_featured"] as const).map((k) => (
                <label key={k} className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
                  {k.replace("is_", "").replace("_", " ")}
                </label>
              ))}
            </div>

            <button type="submit" disabled={uploading || createProduct.isPending} className="w-full bg-primary text-primary-foreground py-3 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors disabled:opacity-60">
              {uploading ? "Uploading…" : "Add Product"}
            </button>
          </form>
        </div>

        {/* Product list */}
        <div className="lg:col-span-3">
          <h2 className="font-heading text-2xl mb-6">Products ({products?.length ?? 0})</h2>
          <div className="space-y-3">
            {products?.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center bg-background">No products yet. Add your first product →</p>}
            {products?.map((p: any) => (
              <div key={p.id} className="bg-background p-4 flex gap-4 items-center shadow-card">
                <div className="h-20 w-20 bg-muted overflow-hidden flex-shrink-0">
                  {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{p.name}</h3>
                  <p className="text-xs text-muted-foreground">{p.categories?.name ?? "Uncategorized"}</p>
                  <p className="text-sm font-semibold mt-1">{formatINR(Number(p.price))}</p>
                </div>
                <button onClick={() => { if (confirm("Delete?")) deleteProduct.mutate(p.id); }} className="text-muted-foreground hover:text-destructive p-2" aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`.input{width:100%;border:1px solid var(--border);padding:0.6rem 0.75rem;font-size:0.875rem;background:var(--background)}.input:focus{outline:none;border-color:var(--primary)}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs tracking-[0.15em] uppercase font-medium block mb-1.5 text-foreground/80">{label}</label>
      {children}
    </div>
  );
}
