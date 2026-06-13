import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Assert that the calling user has the admin role.
 * Call inside a createServerFn handler that uses requireSupabaseAuth middleware.
 */
export async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin only");
}

export { requireSupabaseAuth };
