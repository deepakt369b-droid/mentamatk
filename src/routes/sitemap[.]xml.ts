import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { services } from "@/lib/content";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const staticPaths = [
          "/",
          "/about",
          "/services",
          "/regulatory-landscape",
          "/insights",
          "/gallery",
          "/contact",
          ...services.map((s) => `/services/${s.slug}`),
        ];
        let posts: { slug: string; updated_at: string }[] = [];
        try {
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
          const sb = createClient(process.env["SUPABASE_URL"]!, key, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (i, init) => {
                const h = new Headers(init?.headers);
                if (key.startsWith("sb_")) h.delete("Authorization");
                h.set("apikey", key);
                return fetch(i, { ...init, headers: h });
              },
            },
          });
          const { data } = await sb
            .from("posts")
            .select("slug, updated_at")
            .eq("status", "published");
          posts = data ?? [];
        } catch {
          /* sitemap still serves static pages */
        }
        const urls = [
          ...staticPaths.map((p) => `<url><loc>${origin}${p}</loc></url>`),
          ...posts.map(
            (p) =>
              `<url><loc>${origin}/insights/${encodeURIComponent(p.slug)}</loc><lastmod>${new Date(p.updated_at).toISOString()}</lastmod></url>`,
          ),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
