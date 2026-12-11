/**
 * Media adapter — abstracts storage so the admin pages are provider-agnostic.
 *
 * Selection is controlled by the env var MEDIA_PROVIDER (default: 'supabase').
 * Set to 'cloudinary' to use Cloudinary; see cloudinaryProvider for the stub.
 */

export type ResizeOpts = { w?: number; h?: number; format?: string };

export interface MediaProvider {
  upload(file: File, folder: string): Promise<{ key: string; url: string }>;
  url(key: string, opts?: ResizeOpts): string;
  remove(key: string): Promise<void>;
}

/* ------------------------------------------------------------------ */
/*  Supabase provider — wraps uploadMedia logic from admin-hooks.ts   */
/* ------------------------------------------------------------------ */

async function supabaseUpload(file: File, folder: string) {
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image must be under 10 MB.");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  const SUPABASE_URL = process.env["SUPABASE_URL"] ?? "";
  const SERVICE_KEY = process.env["SUPABASE_SERVICE_KEY"] ?? "";
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
  const resp = await fetch(`${SUPABASE_URL}/storage/v1/object/${folder}/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      "X-Upsert": "false",
    },
    body: file,
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Storage upload failed: ${resp.status} ${body}`);
  }
  // Create a long-lived signed URL for public consumption.
  const signedUrlPath = `${folder}/${encodeURIComponent(key)}`;
  const signedResp = await fetch(
    `${SUPABASE_URL}/storage/v1/object/sign/${signedUrlPath}?expires-in=315360000`,
    { method: "POST", headers: { Authorization: `Bearer ${SERVICE_KEY}` } },
  );
  if (!signedResp.ok) throw new Error("Could not create signed URL");
  const signedData = await signedResp.json();
  const signedUrl = `${SUPABASE_URL}/storage/v1/object/public/${signedUrlPath}${
    signedData.path_dependencies?.signedURL ? `?${new URLSearchParams(signedData.path_dependencies.signedURL as string)}` : ""
  }`;
  return { key, url: signedUrl };
}

function supabaseUrl(key: string, opts?: ResizeOpts): string {
  const SUPABASE_URL = process.env["SUPABASE_URL"] ?? "";
  if (!SUPABASE_URL) return `/${key}`;
  let q = "";
  if (opts?.w) q += `&w=${opts.w}`;
  if (opts?.h) q += `&h=${opts.h}`;
  if (opts?.format) q += `&fm=${opts.format}`;
  return `${SUPABASE_URL}/storage/v1/object/public/${key}${q || ""}`;
}

async function supabaseRemove(key: string): Promise<void> {
  const SUPABASE_URL = process.env["SUPABASE_URL"] ?? "";
  const SERVICE_KEY = process.env["SUPABASE_SERVICE_KEY"] ?? "";
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
  const resp = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${SERVICE_KEY}` },
  });
  if (!resp.ok && resp.status !== 404) {
    throw new Error(`Storage delete failed: ${resp.status}`);
  }
}

const supabaseProvider: MediaProvider = {
  upload: supabaseUpload,
  url: supabaseUrl,
  remove: supabaseRemove,
};

/* ------------------------------------------------------------------ */
/*  Cloudinary provider (stub — ready to implement)                   */
/* ------------------------------------------------------------------ */

async function cloudinaryUpload(file: File, folder: string): Promise<{ key: string; url: string }> {
  // TODO: Implement real Cloudinary upload.
  //   - Use formData with api_key=process.env.CLOUDINARY_API_KEY,
  //     upload_preset=process.env.CLOUDINARY_UPLOAD_PRESET.
  //   - POST to https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload
  //   - Return { key: result.public_id, url: result.secure_url }
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"] ?? "";
  if (!cloudName) throw new Error("Set CLOUDINARY_CLOUD_NAME to use cloudinary provider");
  const key = `${folder}/${crypto.randomUUID()}`;
  // Placeholder return — replace with real fetch above.
  const url = `https://res.cloudinary.com/${cloudName}/image/upload/${key}`;
  return { key, url };
}

function cloudinaryUrl(key: string, opts?: ResizeOpts): string {
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"] ?? "demo";
  // Cloudinary transformation prefix e.g. w_200,h_200,c_fill/
  let transform = "";
  if (opts?.w || opts?.h) {
    const parts: string[] = [];
    if (opts.w) parts.push(`w_${opts.w}`);
    if (opts.h) parts.push(`h_${opts.h}`);
    if (!opts.w || !opts.h) parts.push("c_fill");
    transform = `${parts.join(",")}/`;
  }
  if (opts?.format) {
    transform += `f_${opts.format}/`;
  }
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transform}${key}`;
}

async function cloudinaryRemove(key: string): Promise<void> {
  // TODO: Implement Cloudinary asset deletion.
  //   - Use api_key + api_secret for signed upload preset, or admin API key.
  //   - DELETE https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/destroy
  //     with parameter `public_id=${key}` and `upload_preset=...`.
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"] ?? "demo";
  console.warn(`[media] remove not implemented for Cloudinary: ${cloudName}/${key}`);
}

const cloudinaryProvider: MediaProvider = {
  upload: cloudinaryUpload,
  url: cloudinaryUrl,
  remove: cloudinaryRemove,
};

/* ------------------------------------------------------------------ */
/*  Selection / export                                                  */
/* ------------------------------------------------------------------ */

const providerName = (process.env["MEDIA_PROVIDER"] ?? "supabase") as string;

export const mediaProvider: MediaProvider =
  providerName === "cloudinary" ? cloudinaryProvider : supabaseProvider;
