import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth, assertAdmin } from "./_guard";

const BUCKET = "product-images";

/**
 * Ensure the product-images bucket exists (idempotent, admin-gated).
 * Called once when the admin shell mounts.
 */
export const ensureProductBucket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin.storage.getBucket(BUCKET);
    if (existing) return { ok: true, created: false };
    const { error } = await supabaseAdmin.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
    });
    if (error && !error.message.includes("already exists")) throw new Error(error.message);
    return { ok: true, created: true };
  });
