# Integrations

## Supabase (Lovable Cloud)

- Public reads: `publicClient()` in `src/lib/public.functions.ts` (anon key, RLS applies).
- Server writes: `supabaseAdmin` in `src/integrations/supabase/client.server.ts` (service role, bypasses RLS, dynamic import only inside server handlers).
- Auth: `requireSupabaseAuth` middleware validates JWTs on admin server functions.
- Storage: private bucket for media; 10-year signed URLs (see media adapter below).

## Media provider

`src/lib/media.ts` defines:

```ts
interface MediaProvider {
  upload(file, folder): { key, url };
  url(key, opts?: ResizeOpts);
  remove(key);
}
```

- `supabaseProvider` — Storage REST upload, 10 MB image cap, signed URLs. Default via `MEDIA_PROVIDER=supabase`.
- `cloudinaryProvider` — stub (upload/remove TODO). Selected via `MEDIA_PROVIDER=cloudinary`; implement before switching.

Used by admin screens through `src/lib/admin-hooks.ts` (`uploadMedia`).

## Contact form

`/contact` → react-hook-form + `inquirySchema` client-side → `submitInquiry` server function:
honeypot (`website` must be empty), SHA-256 hashed-IP rate limit (5 per 10 min from `cf-connecting-ip`/`x-forwarded-for`), insert through `supabaseAdmin`, `delivery_status: "STORED"`. No email is sent; inquiries are read in `/admin/inquiries`.

## Analytics & tracking IDs

`src/components/site/Tracking.tsx` injects GTM / GA4 gtag / Meta Pixel only when IDs match the strict regexes in `src/lib/validation.ts` (`GTM_RE`, `GA4_RE`, `PIXEL_RE`). IDs come from `site_settings` via `getSiteSettings`, which never exposes `contact_recipient_email`. CMS values are IDs, never raw scripts.

## Maps

`google_maps_embed_url` validated by `MAPS_RE` (strict embed URL) before rendering.

Related: `docs/API.md`, `docs/SECURITY.md`.

## Icons: NVIDIA GUI Icons

Interface icons come from [NVIDIA Icons](https://github.com/NVIDIA/icons) (NVIDIA GUI Icons, line variant). Only the icons this site uses are vendored, as inline path data, in `src/components/icons/nvidia.tsx`. There is no runtime dependency and no sprite injection, so the icons are present in server-rendered HTML.

- **Licence:** icon artwork is CC-BY-4.0 and must keep the attribution in the file header. "NVIDIA" is a trademark of NVIDIA Corporation and is not licensed here.
- **Regenerate:** `node scripts/vendor-nvidia-icons.js <path to assets/line> src/components/icons/nvidia.tsx <commit>`, where `assets/line` is inside a checkout of the upstream repo. Add new names to the `ICONS` map in the script first.
- **Usage:** `<NIcon name="Shield" className="text-muted-foreground" />` or a named export such as `<Shield />`. Icons are 16px, decorative by default, and take the colour of their text. Give an icon-only control its own text label.
- **One set:** do not mix in another icon library on public pages. `src/components/ui/*` (shadcn) still imports lucide internally.
