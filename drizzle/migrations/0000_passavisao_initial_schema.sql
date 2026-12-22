-- ===== Roles =====
create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- ===== Location =====
create table public.states (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);
create table public.cities (
  id uuid primary key default gen_random_uuid(),
  state_id uuid not null references public.states(id) on delete restrict,
  name text not null,
  unique (state_id, name)
);
create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  name text not null,
  region text,
  is_active boolean not null default true,
  unique (city_id, name)
);
create index neighborhoods_city_id_idx on public.neighborhoods (city_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  position integer not null default 0
);

grant select on public.states, public.cities, public.neighborhoods, public.categories to anon, authenticated;
grant insert, update, delete on public.states, public.cities, public.neighborhoods, public.categories to authenticated;
grant all on public.states, public.cities, public.neighborhoods, public.categories to service_role;
alter table public.states enable row level security;
alter table public.cities enable row level security;
alter table public.neighborhoods enable row level security;
alter table public.categories enable row level security;

create policy "Anyone reads states" on public.states for select to anon, authenticated using (true);
create policy "Admins insert states" on public.states for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update states" on public.states for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete states" on public.states for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone reads cities" on public.cities for select to anon, authenticated using (true);
create policy "Admins insert cities" on public.cities for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update cities" on public.cities for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete cities" on public.cities for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone reads neighborhoods" on public.neighborhoods for select to anon, authenticated using (true);
create policy "Admins insert neighborhoods" on public.neighborhoods for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update neighborhoods" on public.neighborhoods for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete neighborhoods" on public.neighborhoods for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone reads categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins insert categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- ===== Profiles =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_path text,
  neighborhood_id uuid references public.neighborhoods(id) on delete set null,
  account_type text not null default 'morador' check (account_type in ('morador', 'comerciante')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_neighborhood_id_idx on public.profiles (neighborhood_id);
grant select on public.profiles to anon, authenticated;
grant update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Anyone reads public profiles" on public.profiles for select to anon, authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create table public.profile_private (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profile_private to authenticated;
grant all on public.profile_private to service_role;
alter table public.profile_private enable row level security;
create policy "Owner reads private profile" on public.profile_private for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner inserts private profile" on public.profile_private for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owner updates private profile" on public.profile_private for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  _neighborhood uuid;
  _type text;
begin
  begin
    _neighborhood := nullif(new.raw_user_meta_data ->> 'neighborhood_id', '')::uuid;
    if _neighborhood is not null and not exists (select 1 from public.neighborhoods where id = _neighborhood) then
      _neighborhood := null;
    end if;
  exception when others then
    _neighborhood := null;
  end;
  _type := coalesce(new.raw_user_meta_data ->> 'account_type', 'morador');
  if _type not in ('morador', 'comerciante') then _type := 'morador'; end if;

  insert into public.profiles (id, display_name, neighborhood_id, account_type)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), _neighborhood, _type)
  on conflict (id) do nothing;

  insert into public.profile_private (user_id, phone)
  values (new.id, left(nullif(new.raw_user_meta_data ->> 'phone', ''), 30))
  on conflict (user_id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ===== Listings =====
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  kind text not null default 'venda' check (kind in ('venda', 'troca', 'servico', 'gratis', 'divulgacao')),
  title text not null check (char_length(title) between 3 and 100),
  description text not null default '' check (char_length(description) <= 2000),
  price_cents integer check (price_cents is null or price_cents >= 0),
  category_id uuid not null references public.categories(id) on delete restrict,
  neighborhood_id uuid not null references public.neighborhoods(id) on delete restrict,
  condition text check (condition is null or condition in ('novo', 'seminovo', 'usado')),
  advertiser_name text not null default '',
  contact_whatsapp text,
  status text not null default 'active' check (status in ('active', 'paused', 'sold', 'removed')),
  is_demo boolean not null default false,
  is_featured boolean not null default false,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index listings_user_id_idx on public.listings (user_id, created_at desc);
create index listings_category_id_idx on public.listings (category_id);
create index listings_neighborhood_idx on public.listings (neighborhood_id, created_at desc);
create index listings_status_created_idx on public.listings (status, created_at desc);
grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;
grant all on public.listings to service_role;
alter table public.listings enable row level security;
create policy "Public reads visible listings" on public.listings for select to anon using (status in ('active', 'sold'));
create policy "Signed-in reads visible or own listings" on public.listings for select to authenticated
  using (status in ('active', 'sold') or user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users create own listings" on public.listings for insert to authenticated
  with check (user_id = (select auth.uid()) and is_demo = false and is_featured = false and views_count = 0);
create policy "Owners or admins update listings" on public.listings for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owners or admins delete listings" on public.listings for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.protect_listing_fields()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  new.updated_at := now();
  if coalesce(current_setting('app.bump_views', true), '') = '1' then
    return new;
  end if;
  if auth.uid() is not null and not public.has_role(auth.uid(), 'admin') then
    new.is_featured := old.is_featured;
    new.is_demo := old.is_demo;
    new.views_count := old.views_count;
    new.user_id := old.user_id;
  end if;
  return new;
end $$;
revoke execute on function public.protect_listing_fields() from public, anon, authenticated;
create trigger listings_protect_fields before update on public.listings
for each row execute function public.protect_listing_fields();

create or replace function public.increment_listing_views(_listing_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  perform set_config('app.bump_views', '1', true);
  update public.listings set views_count = views_count + 1
  where id = _listing_id and status in ('active', 'sold');
  perform set_config('app.bump_views', '', true);
end $$;
revoke execute on function public.increment_listing_views(uuid) from public;
grant execute on function public.increment_listing_views(uuid) to anon, authenticated, service_role;

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index listing_images_listing_idx on public.listing_images (listing_id, position);
grant select on public.listing_images to anon, authenticated;
grant insert, delete on public.listing_images to authenticated;
grant all on public.listing_images to service_role;
alter table public.listing_images enable row level security;
create policy "Anyone reads listing images" on public.listing_images for select to anon, authenticated using (true);
create policy "Owners add listing images" on public.listing_images for insert to authenticated
  with check (listing_id in (select id from public.listings where user_id = (select auth.uid())));
create policy "Owners or admins remove listing images" on public.listing_images for delete to authenticated
  using (listing_id in (select id from public.listings where user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));

-- ===== Businesses =====
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 100),
  description text not null default '',
  segment text not null default 'Outros',
  address text,
  neighborhood_id uuid not null references public.neighborhoods(id) on delete restrict,
  opening_hours text,
  whatsapp text,
  instagram text,
  image_path text,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index businesses_user_id_idx on public.businesses (user_id);
create index businesses_neighborhood_idx on public.businesses (neighborhood_id);
grant select on public.businesses to anon, authenticated;
grant insert, update, delete on public.businesses to authenticated;
grant all on public.businesses to service_role;
alter table public.businesses enable row level security;
create policy "Anyone reads businesses" on public.businesses for select to anon, authenticated using (true);
create policy "Users create own business" on public.businesses for insert to authenticated
  with check (user_id = (select auth.uid()) and is_demo = false and is_featured = false);
create policy "Owners or admins update businesses" on public.businesses for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owners or admins delete businesses" on public.businesses for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.protect_business_fields()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  new.updated_at := now();
  if auth.uid() is not null and not public.has_role(auth.uid(), 'admin') then
    new.is_featured := old.is_featured;
    new.is_demo := old.is_demo;
    new.user_id := old.user_id;
  end if;
  return new;
end $$;
revoke execute on function public.protect_business_fields() from public, anon, authenticated;
create trigger businesses_protect_fields before update on public.businesses
for each row execute function public.protect_business_fields();

-- ===== Services (professionals) =====
create table public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  professional_name text not null check (char_length(professional_name) between 2 and 100),
  profession text not null,
  description text not null default '',
  neighborhood_id uuid not null references public.neighborhoods(id) on delete restrict,
  whatsapp text,
  image_path text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index services_user_id_idx on public.services (user_id);
create index services_neighborhood_idx on public.services (neighborhood_id);
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Anyone reads services" on public.services for select to anon, authenticated using (true);
create policy "Users create own service" on public.services for insert to authenticated
  with check (user_id = (select auth.uid()) and is_demo = false);
create policy "Owners or admins update services" on public.services for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check ((user_id = (select auth.uid()) and is_demo = false) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owners or admins delete services" on public.services for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ===== Favorites =====
create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index favorites_listing_idx on public.favorites (listing_id);
grant select, insert, delete on public.favorites to authenticated;
grant all on public.favorites to service_role;
alter table public.favorites enable row level security;
create policy "Owner reads favorites" on public.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner adds favorites" on public.favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owner removes favorites" on public.favorites for delete to authenticated using (user_id = (select auth.uid()));

-- ===== Reviews =====
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(listing_id, business_id, service_id) = 1)
);
create index reviews_reviewer_idx on public.reviews (reviewer_id);
create index reviews_listing_idx on public.reviews (listing_id);
create index reviews_business_idx on public.reviews (business_id);
create index reviews_service_idx on public.reviews (service_id);
grant select on public.reviews to anon, authenticated;
grant insert, delete on public.reviews to authenticated;
grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy "Anyone reads reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Users write own reviews" on public.reviews for insert to authenticated with check (reviewer_id = (select auth.uid()));
create policy "Authors or admins delete reviews" on public.reviews for delete to authenticated
  using (reviewer_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ===== Reports =====
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  reason text not null check (reason in ('golpe', 'spam', 'conteudo_inadequado', 'produto_proibido', 'outro')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'dismissed', 'removed')),
  created_at timestamptz not null default now(),
  unique (reporter_id, listing_id)
);
create index reports_listing_idx on public.reports (listing_id);
create index reports_status_idx on public.reports (status, created_at desc);
grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "Reporter or admins read reports" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users file reports" on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open');
create policy "Admins resolve reports" on public.reports for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

-- ===== Opportunities =====
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'outro' check (kind in ('curso', 'capacitacao', 'emprego', 'evento', 'acao_comunitaria', 'programa_social', 'servico_publico', 'empreendedorismo', 'edital', 'outro')),
  title text not null,
  description text not null default '',
  institution text not null default '',
  locality text not null default '',
  neighborhood_id uuid references public.neighborhoods(id) on delete set null,
  deadline date,
  official_url text,
  is_official boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index opportunities_neighborhood_idx on public.opportunities (neighborhood_id);
grant select on public.opportunities to anon, authenticated;
grant insert, update, delete on public.opportunities to authenticated;
grant all on public.opportunities to service_role;
alter table public.opportunities enable row level security;
create policy "Anyone reads opportunities" on public.opportunities for select to anon, authenticated using (true);
create policy "Admins insert opportunities" on public.opportunities for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update opportunities" on public.opportunities for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete opportunities" on public.opportunities for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- ===== Notifications =====
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
grant select, insert, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Owner reads notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner marks notifications" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Admins send notifications" on public.notifications for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));

-- ===== Storage: listing photos =====
create policy "Anyone views listing photos" on storage.objects for select to anon, authenticated
  using (bucket_id = 'listing-photos');
create policy "Users upload own listing photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users delete own listing photos" on storage.objects for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ===== Seed: location and categories =====
insert into public.states (id, code, name) values ('10000000-0000-0000-0000-000000000001', 'RN', 'Rio Grande do Norte');
insert into public.cities (id, state_id, name) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Natal');
insert into public.neighborhoods (id, city_id, name, region) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Mãe Luiza', 'Zona Leste'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'Petrópolis', 'Zona Leste'),
  ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Areia Preta', 'Zona Leste'),
  ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000001', 'Rocas', 'Zona Leste'),
  ('30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', 'Alecrim', 'Zona Leste');

insert into public.categories (id, slug, name, position) values
  ('40000000-0000-0000-0000-000000000001', 'eletronicos', 'Eletrônicos', 1),
  ('40000000-0000-0000-0000-000000000002', 'celulares', 'Celulares e acessórios', 2),
  ('40000000-0000-0000-0000-000000000003', 'moda', 'Moda e vestuário', 3),
  ('40000000-0000-0000-0000-000000000004', 'moveis', 'Móveis e decoração', 4),
  ('40000000-0000-0000-0000-000000000005', 'eletrodomesticos', 'Eletrodomésticos', 5),
  ('40000000-0000-0000-0000-000000000006', 'alimentos', 'Alimentos e bebidas', 6),
  ('40000000-0000-0000-0000-000000000007', 'beleza', 'Beleza e estética', 7),
  ('40000000-0000-0000-0000-000000000008', 'servicos-domesticos', 'Serviços domésticos', 8),
  ('40000000-0000-0000-0000-000000000009', 'construcao', 'Construção e reformas', 9),
  ('40000000-0000-0000-0000-000000000010', 'veiculos', 'Automóveis e motocicletas', 10),
  ('40000000-0000-0000-0000-000000000011', 'imoveis', 'Imóveis', 11),
  ('40000000-0000-0000-0000-000000000012', 'artesanato', 'Artesanato', 12),
  ('40000000-0000-0000-0000-000000000013', 'agricultura', 'Agricultura e produtos regionais', 13),
  ('40000000-0000-0000-0000-000000000014', 'outros', 'Outros', 14);

-- ===== Seed: demonstration content (is_demo = true) =====
insert into public.listings (id, kind, title, description, price_cents, category_id, neighborhood_id, condition, advertiser_name, is_demo, is_featured, views_count, created_at) values
  ('50000000-0000-0000-0000-000000000001', 'venda', 'Bicicleta usada aro 26', 'Bicicleta urbana azul com cestinha. Pneus bons e freios revisados. Anúncio de demonstração.', 28000, '40000000-0000-0000-0000-000000000014', '30000000-0000-0000-0000-000000000001', 'usado', 'Anunciante de demonstração', true, true, 42, now() - interval '3 hours'),
  ('50000000-0000-0000-0000-000000000002', 'venda', 'Geladeira duplex em bom estado', 'Geladeira branca duas portas, gelando bem. Retirada no local. Anúncio de demonstração.', 65000, '40000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000001', 'usado', 'Anunciante de demonstração', true, true, 67, now() - interval '9 hours'),
  ('50000000-0000-0000-0000-000000000003', 'venda', 'Celular seminovo com carregador', 'Aparelho sem marcas de uso, acompanha carregador original. Anúncio de demonstração.', 72000, '40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', 'seminovo', 'Anunciante de demonstração', true, false, 88, now() - interval '1 day'),
  ('50000000-0000-0000-0000-000000000004', 'troca', 'Sofá de dois lugares', 'Sofá cinza conservado. Aceito troca por mesa com cadeiras. Anúncio de demonstração.', null, '40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000002', 'usado', 'Anunciante de demonstração', true, false, 23, now() - interval '2 days'),
  ('50000000-0000-0000-0000-000000000005', 'venda', 'Bolos e doces caseiros', 'Bolo de chocolate e brigadeiros sob encomenda para festas. Anúncio de demonstração.', 4500, '40000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000001', 'novo', 'Anunciante de demonstração', true, true, 54, now() - interval '2 days 5 hours'),
  ('50000000-0000-0000-0000-000000000006', 'servico', 'Eletricista residencial', 'Instalação de tomadas, chuveiros e revisão de quadro elétrico. Anúncio de demonstração.', null, '40000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000001', null, 'Anunciante de demonstração', true, false, 31, now() - interval '4 days'),
  ('50000000-0000-0000-0000-000000000007', 'servico', 'Manicure e pedicure em domicílio', 'Atendimento com hora marcada, material esterilizado. Anúncio de demonstração.', 3500, '40000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000003', null, 'Anunciante de demonstração', true, false, 19, now() - interval '6 days'),
  ('50000000-0000-0000-0000-000000000008', 'venda', 'Cestas de palha e crochê artesanal', 'Peças feitas à mão: cestas, sousplats e tapetes. Anúncio de demonstração.', 2500, '40000000-0000-0000-0000-000000000012', '30000000-0000-0000-0000-000000000001', 'novo', 'Anunciante de demonstração', true, false, 12, now() - interval '9 days'),
  ('50000000-0000-0000-0000-000000000009', 'gratis', 'Doação de livros escolares', 'Livros do ensino fundamental para quem precisar. Anúncio de demonstração.', 0, '40000000-0000-0000-0000-000000000014', '30000000-0000-0000-0000-000000000004', 'usado', 'Anunciante de demonstração', true, false, 8, now() - interval '12 days');

insert into public.listing_images (listing_id, path, position) values
  ('50000000-0000-0000-0000-000000000001', 'demo/bicicleta.jpg', 0),
  ('50000000-0000-0000-0000-000000000002', 'demo/geladeira.jpg', 0),
  ('50000000-0000-0000-0000-000000000003', 'demo/celular.jpg', 0),
  ('50000000-0000-0000-0000-000000000004', 'demo/sofa.jpg', 0),
  ('50000000-0000-0000-0000-000000000005', 'demo/bolo.jpg', 0),
  ('50000000-0000-0000-0000-000000000006', 'demo/eletricista.jpg', 0),
  ('50000000-0000-0000-0000-000000000007', 'demo/manicure.jpg', 0),
  ('50000000-0000-0000-0000-000000000008', 'demo/artesanato.jpg', 0);

insert into public.businesses (id, name, description, segment, address, neighborhood_id, opening_hours, image_path, is_featured, is_demo) values
  ('60000000-0000-0000-0000-000000000001', 'Mercadinho Exemplo', 'Frutas, verduras e mercearia. Estabelecimento fictício de demonstração.', 'Mercearia', 'Endereço de exemplo', '30000000-0000-0000-0000-000000000001', 'Seg a sáb, 7h às 20h', 'demo/mercadinho.jpg', true, true),
  ('60000000-0000-0000-0000-000000000002', 'Salão Exemplo', 'Corte, escova e unhas. Estabelecimento fictício de demonstração.', 'Beleza', 'Endereço de exemplo', '30000000-0000-0000-0000-000000000001', 'Ter a sáb, 9h às 18h', 'demo/manicure.jpg', true, true),
  ('60000000-0000-0000-0000-000000000003', 'Ateliê Exemplo', 'Artesanato em palha e crochê. Estabelecimento fictício de demonstração.', 'Artesanato', 'Endereço de exemplo', '30000000-0000-0000-0000-000000000002', 'Seg a sex, 8h às 17h', 'demo/artesanato.jpg', false, true);

insert into public.services (id, professional_name, profession, description, neighborhood_id, image_path, is_demo) values
  ('70000000-0000-0000-0000-000000000001', 'Profissional de exemplo', 'Eletricista', 'Instalações e reparos residenciais. Perfil fictício de demonstração.', '30000000-0000-0000-0000-000000000001', 'demo/eletricista.jpg', true),
  ('70000000-0000-0000-0000-000000000002', 'Profissional de exemplo', 'Manicure', 'Atendimento em domicílio com hora marcada. Perfil fictício de demonstração.', '30000000-0000-0000-0000-000000000001', 'demo/manicure.jpg', true),
  ('70000000-0000-0000-0000-000000000003', 'Profissional de exemplo', 'Confeiteira', 'Bolos e doces sob encomenda. Perfil fictício de demonstração.', '30000000-0000-0000-0000-000000000003', 'demo/bolo.jpg', true);

insert into public.opportunities (id, kind, title, description, institution, locality, neighborhood_id, deadline, is_official, is_demo) values
  ('80000000-0000-0000-0000-000000000001', 'curso', 'Exemplo: curso gratuito de informática básica', 'Modelo de como um curso aparece aqui. Esta publicação é fictícia e serve apenas de demonstração.', 'Conteúdo de demonstração', 'Mãe Luiza, Natal/RN', '30000000-0000-0000-0000-000000000001', (now() + interval '20 days')::date, false, true),
  ('80000000-0000-0000-0000-000000000002', 'evento', 'Exemplo: feira de pequenos empreendedores', 'Modelo de como um evento aparece aqui. Esta publicação é fictícia e serve apenas de demonstração.', 'Conteúdo de demonstração', 'Mãe Luiza, Natal/RN', '30000000-0000-0000-0000-000000000001', (now() + interval '9 days')::date, false, true),
  ('80000000-0000-0000-0000-000000000003', 'emprego', 'Exemplo: vaga de atendente', 'Modelo de como uma vaga aparece aqui. Esta publicação é fictícia e serve apenas de demonstração.', 'Conteúdo de demonstração', 'Natal/RN', null, (now() + interval '14 days')::date, false, true);