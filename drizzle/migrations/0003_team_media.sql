-- Migration: 0003_team_media
-- Adds team_members table and extends gallery_items with category, published, photo_key.

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text not null default '',
  photo_url text,
  photo_key text,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.team_members to anon;
grant select, insert, update, delete on public.team_members to authenticated;
grant all on public.team_members to service_role;
alter table public.team_members enable row level security;

-- Public can read only published team members
create policy "public reads published team" on public.team_members for select to anon, authenticated using (published = true);
-- Staff can manage all team members
create policy "staff read all team" on public.team_members for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff insert team" on public.team_members for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "staff update team" on public.team_members for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff delete team" on public.team_members for delete to authenticated using (public.is_staff(auth.uid()));

-- Ensure gallery_items has the needed columns (idempotent)
ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '';
ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;
ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS photo_key text;

-- Update gallery RLS: public reads only published
DROP POLICY IF EXISTS "public reads published gallery" ON public.gallery_items;
DROP POLICY IF EXISTS "staff read all gallery" ON public.gallery_items;
CREATE POLICY "public reads published gallery" ON public.gallery_items FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "staff read all gallery" ON public.gallery_items FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- Ensure updated_at triggers exist
DROP TRIGGER IF EXISTS team_members_touch ON public.team_members;
CREATE TRIGGER team_members_touch BEFORE UPDATE ON public.team_members FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
