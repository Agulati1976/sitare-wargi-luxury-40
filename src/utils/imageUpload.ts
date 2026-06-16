// Hostinger product image upload helpers.
// Uploads go to https://cdn.sitarewargi.com/api/upload-image.php (PHP on Hostinger),
// which saves into /assets/products/<filename> and returns a public URL.

const CDN_URL = (import.meta.env.VITE_HOSTINGER_CDN_URL ?? "").replace(/\/$/, "");
const UPLOAD_TOKEN = import.meta.env.VITE_HOSTINGER_UPLOAD_TOKEN ?? "";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export type UploadResult =
  | { success: true; url: string; filename: string }
  | { success: false; error: string };

export type DeleteResult =
  | { success: true }
  | { success: false; error: string };

function makeFilename(productSlug: string, originalName: string): string {
  const ext = (originalName.split(".").pop() ?? "jpg").toLowerCase();
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const safeSlug =
    (productSlug || "product")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product";
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  return `${safeSlug}-${ts}-${rand}.${safeExt}`;
}

async function compressImage(file: File, maxWidth = 1200, quality = 0.82): Promise<File> {
  if (typeof window === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxWidth / bitmap.width);
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", quality));
    if (!blob || blob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}


export async function uploadProductImage(
  file: File,
  productSlug: string,
): Promise<UploadResult> {
  if (!CDN_URL || !UPLOAD_TOKEN) {
    return {
      success: false,
      error:
        "Image upload is not configured. Set VITE_HOSTINGER_CDN_URL and VITE_HOSTINGER_UPLOAD_TOKEN.",
    };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { success: false, error: `Unsupported file type: ${file.type || "unknown"}` };
  }
  if (file.size > MAX_BYTES) {
    return { success: false, error: `File too large (max 5 MB)` };
  }

  // Compress to WebP (resize to max 1200px) before upload for faster page loads.
  const compressed = await compressImage(file);
  const filename = makeFilename(productSlug, compressed.name);
  const form = new FormData();
  form.append("image", compressed);
  form.append("filename", filename);

  try {
    const res = await fetch(`${CDN_URL}/api/upload-image.php`, {
      method: "POST",
      headers: { "X-Upload-Token": UPLOAD_TOKEN },
      body: form,
    });

    const text = await res.text();
    if (text.startsWith("<?php")) {
      return {
        success: false,
        error: "Server is not executing PHP. Check Hostinger PHP settings.",
      };
    }

    let json: any;
    try {
      json = JSON.parse(text);
    } catch {
      return { success: false, error: `Invalid server response (HTTP ${res.status})` };
    }

    if (!res.ok || !json.success) {
      return { success: false, error: json.error ?? `HTTP ${res.status}` };
    }
    return { success: true, url: json.url, filename: json.filename };
  } catch (err: any) {
    return { success: false, error: err?.message ?? "Network error" };
  }
}

/** Extract `<filename>.jpg` from a CDN URL like `https://cdn.sitarewargi.com/assets/products/foo.jpg`. */
export function filenameFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/");
    const last = parts[parts.length - 1];
    return last && /\.(jpg|jpeg|png|webp)$/i.test(last) ? last : null;
  } catch {
    return null;
  }
}

export async function deleteProductImage(filename: string): Promise<DeleteResult> {
  if (!CDN_URL || !UPLOAD_TOKEN) {
    return { success: false, error: "CDN not configured" };
  }
  try {
    const res = await fetch(`${CDN_URL}/api/delete-image.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Upload-Token": UPLOAD_TOKEN,
      },
      body: JSON.stringify({ filename }),
    });
    const text = await res.text();
    let json: any;
    try {
      json = JSON.parse(text);
    } catch {
      return { success: false, error: `Invalid server response (HTTP ${res.status})` };
    }
    if (!res.ok || !json.success) {
      return { success: false, error: json.error ?? `HTTP ${res.status}` };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message ?? "Network error" };
  }
}

export type MediaImage = { filename: string; url: string; size: number; mtime: number };
export type ListResult =
  | { success: true; images: MediaImage[] }
  | { success: false; error: string };

export async function listProductImages(): Promise<ListResult> {
  if (!CDN_URL || !UPLOAD_TOKEN) {
    return { success: false, error: "CDN not configured" };
  }
  try {
    const res = await fetch(`${CDN_URL}/api/list-images.php`, {
      method: "GET",
      headers: { "X-Upload-Token": UPLOAD_TOKEN },
    });
    const text = await res.text();
    let json: any;
    try {
      json = JSON.parse(text);
    } catch {
      return { success: false, error: `Invalid server response (HTTP ${res.status})` };
    }
    if (!res.ok || !json.success) {
      return { success: false, error: json.error ?? `HTTP ${res.status}` };
    }
    return { success: true, images: json.images ?? [] };
  } catch (err: any) {
    return { success: false, error: err?.message ?? "Network error" };
  }
}
