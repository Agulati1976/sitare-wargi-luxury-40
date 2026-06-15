import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listProductsAdmin, deleteProduct, duplicateProduct } from "@/lib/admin/products.functions";
import { formatINR } from "@/lib/cart";
import { Plus, Trash2, Copy, Search } from "lucide-react";
import { useState, useMemo } from "react";
import { notify } from "@/lib/notify";

export const Route = createFileRoute("/admin/products/")({
  component: ProductsListPage,
});

function ProductsListPage() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listProductsAdmin);
  const del = useServerFn(deleteProduct);
  const dup = useServerFn(duplicateProduct);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: products, isLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => fetchList(),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { notify.success("Product deleted"); qc.invalidateQueries({ queryKey: ["admin-products"] }); },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  const dupMut = useMutation({
    mutationFn: (id: string) => dup({ data: { id } }),
    onSuccess: () => { notify.success("Duplicated"); qc.invalidateQueries({ queryKey: ["admin-products"] }); },
    onError: (e: any) => notify.error("Something went wrong", e.message),
  });

  const filtered = useMemo(() => {
    let rows = products ?? [];
    if (statusFilter !== "all") rows = rows.filter((p: any) => p.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((p: any) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
    }
    return rows;
  }, [products, search, statusFilter]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-3xl">Products</h1>
          <p className="text-sm text-muted-foreground mt-1">{products?.length ?? 0} products</p>
        </div>
        <Link to="/admin/products/new" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-md text-xs uppercase tracking-wider font-medium hover:opacity-90">
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <div className="bg-background rounded-lg border border-border">
        <div className="p-4 border-b border-border flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" className="input !pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input !w-auto">
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No products found. <Link to="/admin/products/new" className="text-primary hover:underline">Add your first →</Link></p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Product</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Category</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium hidden sm:table-cell">Price</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Stock</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p: any) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="p-3">
                      <Link to="/admin/products/$id" params={{ id: p.id }} className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-12 bg-muted rounded overflow-hidden flex-shrink-0">
                          {p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{p.name}</div>
                          <div className="text-xs text-muted-foreground truncate">/{p.slug}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="p-3 hidden md:table-cell text-muted-foreground">{p.categories?.name ?? "—"}</td>
                    <td className="p-3"><StatusPill status={p.status} /></td>
                    <td className="p-3 hidden sm:table-cell">{formatINR(Number(p.price))}</td>
                    <td className="p-3 hidden md:table-cell">{p.stock}</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button onClick={() => dupMut.mutate(p.id)} className="p-2 text-muted-foreground hover:text-foreground" aria-label="Duplicate">
                        <Copy className="h-4 w-4" />
                      </button>
                      <button onClick={() => { if (confirm(`Delete "${p.name}"?`)) deleteMut.mutate(p.id); }} className="p-2 text-muted-foreground hover:text-destructive" aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-700",
    draft: "bg-amber-100 text-amber-700",
    archived: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${map[status] ?? ""}`}>{status}</span>;
}
