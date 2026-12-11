-- Social profile URLs for the public footer (editable CMS fields, optional).
alter table public.site_settings
  add column if not exists social_linkedin text,
  add column if not exists social_x text,
  add column if not exists social_instagram text,
  add column if not exists social_youtube text;

-- Public read grant is column-scoped (0002); extend it to the new columns.
grant select (social_linkedin, social_x, social_instagram, social_youtube)
  on public.site_settings to anon;
