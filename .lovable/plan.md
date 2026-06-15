## Goal

Keep `sitarewargi.com` on Lovable (SSR + SEO intact), and move product image hosting to your Hostinger Cloud server — same PHP pattern you used in School Pulse Cards, just adapted for products.

When you upload an image in `/admin/products/new` (or edit a product), it goes directly to Hostinger's `/assets/products/` folder via PHP, and the returned URL is stored in Supabase `products.images[]`.

## Current state I found

- Admin product editor exists at `src/components/admin/ProductEditor.tsx` with an `ImageUploader` component.
- **It currently tries to use a Supabase Storage bucket `product-images` that doesn't exist** → uploads are silently broken. We'll replace that code path entirely.
- No `.htaccess` / no SPA fallback needed — your site stays on Lovable.
- Auth + admin role gating already in place (`has_role`, `user_roles`, `_authenticated`-style admin routes).

## Architecture

```text
Browser (admin panel on sitarewargi.com — Lovable)
        │  multipart/form-data: image + filename
        ▼
https://cdn.sitarewargi.com/api/upload-image.php   ← Hostinger
        │
        ▼
/public_html/assets/products/<slug>-<timestamp>.<ext>
        │
        └─► returns { success: true, url: "https://cdn.sitarewargi.com/assets/products/...jpg" }

URL saved in Supabase: products.images = ["https://cdn.sitarewargi.com/..."]
```

Browser `<img src="https://cdn.sitarewargi.com/...">` loads directly from Hostinger CDN — no proxying through Lovable.

## What you do on Hostinger (one-time, manual)

1. **Add subdomain** in hPanel: `cdn.sitarewargi.com` → document root `/public_html/cdn` (or whatever you prefer).
2. **DNS**: a CNAME `cdn` → your Hostinger server, or A record to Hostinger IP. Wait for SSL to auto-provision.
3. **Upload these files I'll generate** into that subdomain's root:
   - `api/upload-image.php`
   - `api/delete-image.php`
   - `.htaccess` (CORS + cache headers + protections)
   - empty folder `assets/products/` (chmod 755)
4. Set a shared secret env var on Hostinger by editing the PHP files (one line) — basic auth so randoms can't dump images into your bucket.

## What I'll change in the code

### 1. Generate Hostinger files in `hostinger/` (new folder, ready to upload)

```text
hostinger/
├── .htaccess              # CORS for sitarewargi.com, image cache 1y, deny PHP exec in /assets
├── api/
│   ├── upload-image.php   # validates type/size, checks X-Upload-Token header, saves to /assets/products/
│   └── delete-image.php   # token-protected, deletes by filename
└── README.md              # step-by-step Hostinger setup
```

Key differences from your School Pulse Cards version:
- Folder is `assets/products/` (not `assets/`)
- Filename is `<slug>-<timestamp>-<rand>.<ext>` (products can have many images per product, unlike one-per-student)
- CORS locked to `https://sitarewargi.com` + `https://www.sitarewargi.com` + Lovable preview origin (not `*`)
- `X-Upload-Token` header check (shared secret) so the endpoint isn't open to abuse
- Returns `{ url, filename }` — same shape as before

### 2. Add the secret in Lovable

`VITE_HOSTINGER_CDN_URL` = `https://cdn.sitarewargi.com` (public)
`VITE_HOSTINGER_UPLOAD_TOKEN` = the shared secret (technically public since it's in the bundle — see "Security note" below)

### 3. New util: `src/utils/imageUpload.ts`

Mirror of your School Pulse version, adapted for products:

```ts
export async function uploadProductImage(file: File, productSlug: string):
  Promise<{ success: boolean; url?: string; filename?: string; error?: string }>
export async function deleteProductImage(filename: string):
  Promise<{ success: boolean; error?: string }>
```

### 4. Replace `ImageUploader` in `src/components/admin/ProductEditor.tsx`

- Remove the broken `supabase.storage.from("product-images")` calls
- Use `uploadProductImage(file, slug)` instead
- On image remove: also call `deleteProductImage(filename)` (extract filename from URL)
- Show upload progress + per-file error toasts (handle "wrong type", "too large", "auth failed")
- Validate: max 5MB, types `jpeg/png/webp`, max 8 images per product

### 5. No changes to the public site

`ProductCard` already does `<img src={product.images[0]} />` — absolute URLs from Hostinger Just Work. Same for product detail and cart pages.

### 6. Don't touch

- `_authenticated` / admin gating — already correct
- Supabase schema — `products.images text[]` already exists
- `.htaccess` in the Lovable project — not needed, site stays on Lovable

## Security note (important, please read)

`VITE_*` env vars ship in the browser bundle, so the upload token is visible to anyone who inspects your site. That's the same trade-off your School Pulse Cards project has. It prevents random bots from spamming the endpoint, but a determined user could extract it.

For an admin-only upload endpoint, a stronger pattern is:
- Upload through a **TanStack server function** (`createServerFn` with `requireSupabaseAuth` + `has_role('admin')` check)
- The server fn forwards the file to Hostinger using a server-only secret (`HOSTINGER_UPLOAD_TOKEN` — never reaches browser)
- Only authenticated admins can hit the endpoint

I'll build the simple `VITE_` version by default since that's what you used in School Pulse. **If you want the secure server-fn version instead, say so** and I'll wire that path (it's ~30 extra lines, same end-user experience).

## Files I'll create / edit

**Create:**
- `hostinger/README.md` — setup steps for Hostinger
- `hostinger/.htaccess`
- `hostinger/api/upload-image.php`
- `hostinger/api/delete-image.php`
- `src/utils/imageUpload.ts`

**Edit:**
- `src/components/admin/ProductEditor.tsx` (swap `ImageUploader` internals)

**Migration:** none. Schema already supports `text[]` for images.

## Open questions before I build

1. **Subdomain confirmed as `cdn.sitarewargi.com`?** Or do you want `images.` / `media.` / something else?
2. **Token approach** — go with the simple `VITE_` token (matches School Pulse Cards), or the more secure server-function path?
3. **Delete behavior** — when admin removes an image from a product, also delete the file from Hostinger? (Recommended yes; otherwise the bucket grows forever.)
