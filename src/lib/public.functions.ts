import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { inquirySchema } from "./validation";
import { withTtlCache } from "@/lib/cache";

/** Read-only publishable client for public data (RLS applies as anon). */
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export type PublicSettings = Omit<
  Database["public"]["Tables"]["site_settings"]["Row"],
  "contact_recipient_email"
>;

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:site_settings", 5 * 60 * 1000, async () => {
    const client = publicClient();
    if (!client) return null;
    const { data, error } = await client
      .from("site_settings")
      .select(
        "id, site_title, site_description, gtm_id, ga4_id, meta_pixel_id, bing_verification, google_verification, google_maps_embed_url, social_linkedin, social_x, social_instagram, social_youtube, updated_at",
      )
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error("Could not load settings");
    return data;
  });
});

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:published_posts", 60 * 1000, async () => {
    const client = publicClient();
    if (!client) return [];
    const { data, error } = await client
      .from("posts")
      .select("id, slug, title, excerpt, cover_url, published_at, updated_at, body")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Could not load insights");
    // Reading time is derived here so the article body never ships to the list.
    return (data ?? []).map(({ body: text, ...post }) => ({
      ...post,
      reading_minutes: Math.max(1, Math.round(text.split(/\s+/).length / 200)),
    }));
  });
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const client = publicClient();
    if (!client) return null;
    const { data: post, error } = await client
      .from("posts")
      .select("*")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error("Could not load article");
    return post;
  });

export const listGallery = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:gallery", 5 * 60 * 1000, async () => {
    const client = publicClient();
    if (!client) return [];
    const { data, error } = await client
      .from("gallery_items")
      .select("*")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load gallery");
    return data ?? [];
  });
});

async function sha256(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Stores a contact inquiry. Honeypot + per-IP rate limit (5 per 10 minutes). */
export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const req = getRequest();
    const ip =
      req.headers.get("cf-connecting-ip") ??
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const ipHash = await sha256(`mentamark:${ip}`);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= 5)
      return {
        ok: false as const,
        error: "Too many submissions. Please try again in a few minutes.",
      };

    const { error } = await supabaseAdmin.from("inquiries").insert({
      full_name: data.full_name,
      company_name: data.company_name || null,
      email: data.email,
      phone: data.phone || null,
      sector: data.sector ?? null,
      service_interest: data.service_interest || null,
      message: data.message,
      delivery_status: "STORED",
      ip_hash: ipHash,
    });
    if (error)
      return {
        ok: false as const,
        error: "We could not send your message. Please email info@mentamark.com.",
      };
    return { ok: true as const };
  });

export const getOrigin = createServerFn({ method: "GET" }).handler(() => {
  const req = getRequest();
  const url = new URL(req.url);
  const sandboxHost = url.hostname === "localhost" ? req.headers.get("x-forwarded-host") : null;
  return sandboxHost ? `https://${sandboxHost}` : url.origin;
});

export const listTeam = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:team", 5 * 60 * 1000, async () => {
    const client = publicClient();
    if (!client) return [];
    const { data, error } = await client
      .from("team_members")
      .select("id, name, role, bio, photo_url, sort_order, published")
      .eq("published", true)
      .order("sort_order");
    if (error) throw new Error("Could not load team");
    return data ?? [];
  });
});

export const listLatestPosts = createServerFn({ method: "GET" })
  .inputValidator((d: { limit?: number }) =>
    z.object({ limit: z.number().int().min(1).max(100).optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    const client = publicClient();
    if (!client) return [];
    const limit = data.limit ?? 6;
    const { data: posts, error } = await client
      .from("posts")
      .select("id, slug, title, excerpt, cover_url, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error("Could not load latest posts");
    return posts ?? [];
  });

export const getTeamMember = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data }) => {
    const client = publicClient();
    if (!client) return null;
    const { data: member, error } = await client
      .from("team_members")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Could not load team member");
    return member;
  });
