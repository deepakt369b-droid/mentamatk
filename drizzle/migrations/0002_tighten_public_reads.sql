ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;
DROP POLICY IF EXISTS "public reads gallery" ON public.gallery_items;
CREATE POLICY "public reads published gallery" ON public.gallery_items FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "staff read all gallery" ON public.gallery_items FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "public reads settings" ON public.site_settings;
CREATE POLICY "public reads site row" ON public.site_settings FOR SELECT TO anon USING (id = 1);
CREATE POLICY "staff read settings" ON public.site_settings FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
REVOKE SELECT ON public.site_settings FROM anon;
GRANT SELECT (id, site_title, site_description, gtm_id, ga4_id, meta_pixel_id, bing_verification, google_verification, google_maps_embed_url, updated_at) ON public.site_settings TO anon;