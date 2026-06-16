import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { notify } from "@/lib/notify";
import logoAsset from "@/assets/logo.webp.asset.json";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Sitare Wargi" }, { name: "description", content: "Sign in to your Sitare Wargi account." }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (error) throw error;
        notify.success("Account created! Check your email to confirm (if enabled).");
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        notify.success("Welcome back!");
        navigate({ to: "/admin" });
      }
    } catch (err: any) {
      notify.error("Something went wrong", err.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blush px-4 py-12">
      <div className="w-full max-w-md bg-background p-10 shadow-luxury">
        <Link to="/" className="block text-center mb-8">
          <img src={logoAsset.url} alt="Sitare Wargi" className="h-12 mx-auto" />
        </Link>
        <h1 className="font-heading text-3xl text-center mb-2">{mode === "signin" ? "Welcome back" : "Join Sitare Wargi"}</h1>
        <p className="text-sm text-muted-foreground text-center mb-8">
          {mode === "signin" ? "Sign in to your account" : "Create your account to begin"}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs tracking-[0.2em] uppercase font-medium block mb-2">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs tracking-[0.2em] uppercase font-medium block mb-2">Password</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground py-3.5 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors disabled:opacity-60">
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
        <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-6 w-full text-sm text-muted-foreground hover:text-primary">
          {mode === "signin" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
