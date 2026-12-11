create type public.app_role as enum ('super_admin','editor');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role public.app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role public.app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create or replace function public.is_staff(_user_id uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id) $$;
create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'super_admin'));
create policy "super admin manages roles" on public.user_roles for all to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));

create or replace function public.handle_first_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='super_admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'super_admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users for each row execute function public.handle_first_admin();

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_url text,
  seo_title text,
  seo_description text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  author_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "public reads published" on public.posts for select to anon, authenticated using (status='published');
create policy "staff read all" on public.posts for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff insert" on public.posts for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "staff update" on public.posts for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff delete" on public.posts for delete to authenticated using (public.is_staff(auth.uid()));
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  alt text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.gallery_items to anon;
grant select, insert, update, delete on public.gallery_items to authenticated;
grant all on public.gallery_items to service_role;
alter table public.gallery_items enable row level security;
create policy "public reads gallery" on public.gallery_items for select to anon, authenticated using (true);
create policy "staff insert gallery" on public.gallery_items for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "staff update gallery" on public.gallery_items for update to authenticated using (public.is_staff(auth.uid()));
create policy "staff delete gallery" on public.gallery_items for delete to authenticated using (public.is_staff(auth.uid()));

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  site_title text not null default 'Méntämark Global Consulting',
  site_description text not null default 'UAE regulatory compliance, AML/CFT/CPF and risk advisory for FIs and DNFBPs.',
  gtm_id text, ga4_id text, meta_pixel_id text,
  bing_verification text, google_verification text,
  google_maps_embed_url text,
  contact_recipient_email text not null default 'info@mentamark.com',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);
grant select on public.site_settings to anon;
grant select, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "super admin updates settings" on public.site_settings for update to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, company_name text, email text not null, phone text,
  sector text check (sector in ('FI','DNFBP')), regulator text, service_interest text,
  message text not null, delivery_status text not null default 'PENDING',
  ip_hash text, created_at timestamptz not null default now()
);
grant select, update, delete on public.inquiries to authenticated;
grant all on public.inquiries to service_role;
alter table public.inquiries enable row level security;
create policy "staff read inquiries" on public.inquiries for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff delete inquiries" on public.inquiries for delete to authenticated using (public.is_staff(auth.uid()));
create index inquiries_ip_created on public.inquiries(ip_hash, created_at);