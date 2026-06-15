import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { claimAdmin, checkIsAdmin } from "@/lib/admin.functions";
import { ensureProductBucket } from "@/lib/admin/storage.functions";
import { notify } from "@/lib/notify";
import { Menu } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — Sitare Wargi" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const claim = useServerFn(claimAdmin);
  const check = useServerFn(checkIsAdmin);
  const ensureBucket = useServerFn(ensureProductBucket);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      setEmail(data.session.user.email ?? null);
      try {
        const r = await claim();
        if (r.becameAdmin) notify.success("You're now the admin!");
        const c = await check();
        setIsAdmin(c.isAdmin);
        if (c.isAdmin) {
          ensureBucket().catch(() => {});
        }
      } catch (e: any) {
        notify.error("Something went wrong", e.message);
      } finally {
        setChecking(false);
      }
    });
  }, [navigate, claim, check, ensureBucket]);

  if (checking) {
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

  return (
    <div className="min-h-screen flex bg-muted/30">
      <AdminSidebar email={email ?? ""} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 lg:hidden flex items-center gap-3 px-4 border-b border-border bg-background">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="p-2 -ml-2">
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-medium">Admin</span>
        </header>
        <main className="flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
