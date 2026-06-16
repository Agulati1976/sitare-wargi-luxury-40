## Why the site is slow

I checked your assets. Most images are massive PNGs (1.3 MB – 2.4 MB each) being served at full size on every page:

| File | Size |
|---|---|
| kurtis-collection.png | 2.4 MB |
| coordsets-collection.png | 2.4 MB |
| suits-collection.png | 2.1 MB |
| hero-mobile.png | 2.0 MB |
| hero-desktop.png | 1.9 MB |
| hero2-desktop / hero2-mobile.png | ~1.8 MB each |
| shirt / dress / party-queen / product-* | 1.1 – 1.5 MB each |

That's ~20 MB of imagery loading on the homepage alone. Target after optimization: **under 1.5 MB total** for the homepage, with the LCP hero under 150 KB.

## Plan

### 1. Re-compress and convert all hero/collection/product assets to WebP
- Use `cwebp` / `sharp` in the sandbox to convert every PNG and JPG under `src/assets/` to WebP at quality 78.
- Resize to sensible max dimensions:
  - Hero desktop: max 1920px wide
  - Hero mobile: max 900px wide
  - Collection tiles & product cards: max 800px wide
  - Banner (party queen): max 1920px wide
- Re-upload each as a new `.asset.json` via `lovable-assets`, replace the old pointers, delete the old PNG pointers.
- Expected reduction: ~90% smaller (e.g. 2.4 MB → ~150 KB).

### 2. Product images from the database (Supabase storage)
- Product images uploaded via the admin are also unoptimized. Add a lightweight client-side compression step in `src/utils/imageUpload.ts` so new uploads are resized to max 1200px and converted to WebP at q80 before hitting storage. Existing rows stay as-is (a separate batch job can re-encode them later if you want).

### 3. ProductCard & gallery rendering
- Add `sizes` attribute to `<img>` so the browser picks the right resolution: `sizes="(max-width: 768px) 50vw, 20vw"` on product cards.
- Use `loading="lazy"` everywhere except the LCP image (hero), which keeps `fetchPriority="high"` + preload (already in place).
- Replace `aspect-[2/3]` placeholder color with a very light blurred CSS so cards don't flash white.

### 4. Other quick wins
- The hero carousel preloads only `heroDesktop` — also add a `media`-scoped preload for `heroMobile` so mobile users don't download desktop.
- Remove duplicate `productStrawberry` / `productNavy` from the Instagram strip if you want, or leave (small impact).

### Out of scope (ask if you want)
- Switching to a real image CDN with on-the-fly resizing (Cloudflare Images). Current plan keeps everything on Lovable CDN.
- Re-encoding existing product images already stored in Supabase.

### Files touched
- `src/assets/*.asset.json` (regenerated for each image)
- `src/assets/*.png` / `*.jpg` source files (deleted after re-upload)
- `src/routes/index.tsx` (asset imports already reference `.asset.json` so just the pointer swap)
- `src/components/ProductCard.tsx` (add `sizes`)
- `src/routes/product.$slug.tsx` (add `sizes` on gallery)
- `src/utils/imageUpload.ts` (client-side compress on upload)

Net effect: homepage payload drops from ~20 MB to ~1–1.5 MB, LCP should improve dramatically on both mobile and desktop.