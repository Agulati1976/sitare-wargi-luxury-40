# Hostinger Image CDN — Setup for sitarewargi.com

This folder contains the PHP scripts and `.htaccess` you upload to your **Hostinger Cloud** account to host product images for your Lovable-hosted store.

Final result:
- Website stays on Lovable at `https://sitarewargi.com` (keeps SSR + SEO).
- Product images upload from the admin panel directly to your Hostinger server.
- Images served from `https://cdn.sitarewargi.com/assets/products/<filename>`.

---

## 1. Create the subdomain on Hostinger

1. Log into **hPanel** → **Domains** → **Subdomains**.
2. Create subdomain `cdn` under `sitarewargi.com`.
3. Document root: `public_html/cdn` (default is fine).
4. Wait for SSL to auto-provision (usually a few minutes). Check by visiting `https://cdn.sitarewargi.com` — you should see an empty / 403 page (that's fine).

## 2. Upload the files

Using File Manager or FTP, upload this entire folder into `public_html/cdn/`. After upload, your structure should look like:

```
public_html/cdn/
├── .htaccess
├── api/
│   ├── upload-image.php
│   └── delete-image.php
└── assets/
    └── products/        ← create this empty folder, chmod 755
```

Create the empty `assets/products/` folder via File Manager — PHP will also create it on first upload, but pre-creating it avoids permission issues.

## 3. Set your upload token

Pick a long random string (e.g. run `openssl rand -hex 32` or use any password generator). This is your shared secret between the Lovable site and Hostinger.

Edit **both** PHP files and replace the placeholder on line 2:

```php
$UPLOAD_TOKEN = 'PASTE_YOUR_LONG_RANDOM_TOKEN_HERE';
```

Use the **same value** in both `upload-image.php` and `delete-image.php`.

## 4. Set the secret in Lovable

In the Lovable project, the same token must be set as `VITE_HOSTINGER_UPLOAD_TOKEN`, and the CDN URL as `VITE_HOSTINGER_CDN_URL=https://cdn.sitarewargi.com`. (Lovable will prompt for these.)

## 5. Test the endpoint

```bash
curl -X POST https://cdn.sitarewargi.com/api/upload-image.php \
  -H "X-Upload-Token: YOUR_TOKEN" \
  -F "image=@/path/to/test.jpg" \
  -F "filename=test-abc-123.jpg"
```

Expected response:

```json
{"success":true,"url":"https://cdn.sitarewargi.com/assets/products/test-abc-123.jpg","filename":"test-abc-123.jpg"}
```

Then open `https://cdn.sitarewargi.com/assets/products/test-abc-123.jpg` in a browser — you should see the image.

## Security notes

- `.htaccess` blocks PHP execution inside `/assets/` so a malicious upload renamed `.php` can't run.
- File-type sniffing uses `finfo` (real MIME check, not just extension).
- Max upload size 5 MB, types limited to JPEG/PNG/WebP.
- `X-Upload-Token` header is required; missing/wrong → `401`.
- CORS is locked to your Lovable + production origins.
- The token in the Lovable bundle is visible to browser inspectors. It only stops casual abuse — if you need stronger protection, ask the assistant to convert uploads to a TanStack server function.

## Adjusting CORS origins

In `.htaccess`, the `SetEnvIf Origin` block lists which origins can call the API. If your Lovable preview URL changes or you add another domain, edit that list.

## Cache

Images in `/assets/` are served with `Cache-Control: public, max-age=31536000, immutable` (1 year). If you ever replace an image with the **same filename**, browsers/CDNs may serve the old version. Always upload with a new filename — the admin panel already appends a timestamp + random suffix, so this is taken care of.
