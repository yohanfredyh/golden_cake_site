-- ─────────────────────────────────────────────────────────────
-- GOLDEN CAKE — schéma initial (Phase 10)
--
-- Principes de sécurité :
--  • RLS activée sur toutes les tables.
--  • Le public (rôle anon) ne lit que le contenu publié.
--  • Seuls les comptes présents dans admin_users peuvent modifier.
--  • Les commandes ne sont JAMAIS lisibles publiquement : elles sont créées
--    par le serveur du site (clé secrète) après validation et recalcul des prix.
--  • Les images des commandes sont dans un espace de stockage PRIVÉ.
-- ─────────────────────────────────────────────────────────────

-- ── Administrateurs ──────────────────────────────────────────
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "Un admin voit la liste des admins" on public.admin_users
  for select to authenticated using ((select public.is_admin()));

-- Horodatage automatique
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Produits ─────────────────────────────────────────────────
create table public.products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  category text not null check (category in ('cake-topper', 'impression-comestible')),
  name text not null check (char_length(name) between 2 and 120),
  short_description text not null default '' check (char_length(short_description) <= 300),
  description text not null default '' check (char_length(description) <= 2000),
  details text[] not null default '{}',
  occasions text[] not null default '{}'
    check (occasions <@ array['anniversaire', 'mariage', 'bapteme', 'evenement', 'professionnel']),
  -- Champs de personnalisation (préréglages définis dans le code du site)
  fields text[] not null default '{}',
  base_price integer not null check (base_price >= 0 and base_price <= 10000000),
  price_is_provisional boolean not null default true,
  illustration text not null default 'gateauRoseBlanc',
  photo_path text,
  featured boolean not null default false,
  published boolean not null default true,
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
create trigger products_updated_at before update on public.products
  for each row execute function public.touch_updated_at();

create policy "Lecture publique des produits publiés" on public.products
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "Les admins gèrent les produits" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Suppléments des options (matériau, dimension, couleur…) ──
create table public.option_prices (
  option_id text not null,
  choice_value text not null,
  price_delta integer not null check (price_delta >= 0 and price_delta <= 1000000),
  updated_at timestamptz not null default now(),
  primary key (option_id, choice_value)
);
alter table public.option_prices enable row level security;
create trigger option_prices_updated_at before update on public.option_prices
  for each row execute function public.touch_updated_at();

create policy "Lecture publique des suppléments" on public.option_prices
  for select to anon, authenticated using (true);
create policy "Les admins gèrent les suppléments" on public.option_prices
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Paramètres du site (une seule ligne) ─────────────────────
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  contact_email text check (contact_email is null or char_length(contact_email) <= 200),
  contact_phone text check (contact_phone is null or char_length(contact_phone) <= 40),
  address text check (address is null or char_length(address) <= 300),
  city text check (city is null or char_length(city) <= 120),
  opening_hours text check (opening_hours is null or char_length(opening_hours) <= 200),
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://'),
  facebook_url text check (facebook_url is null or facebook_url ~ '^https://'),
  tiktok_url text check (tiktok_url is null or tiktok_url ~ '^https://'),
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.touch_updated_at();
insert into public.site_settings (id) values (1);

create policy "Lecture publique des paramètres" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Les admins modifient les paramètres" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Témoignages ──────────────────────────────────────────────
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 2 and 80),
  occasion text check (occasion is null or char_length(occasion) <= 80),
  quote text not null check (char_length(quote) between 10 and 600),
  rating smallint check (rating is null or rating between 1 and 5),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.touch_updated_at();

create policy "Lecture publique des témoignages publiés" on public.testimonials
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "Les admins gèrent les témoignages" on public.testimonials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Galerie de réalisations ──────────────────────────────────
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  occasion text check (occasion is null or occasion in ('anniversaire', 'mariage', 'bapteme', 'evenement', 'professionnel')),
  category text check (category is null or category in ('cake-topper', 'impression-comestible')),
  image_path text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.gallery_items enable row level security;
create trigger gallery_items_updated_at before update on public.gallery_items
  for each row execute function public.touch_updated_at();

create policy "Lecture publique de la galerie publiée" on public.gallery_items
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "Les admins gèrent la galerie" on public.gallery_items
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Commandes ────────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status text not null default 'nouvelle'
    check (status in ('nouvelle', 'confirmee', 'en-preparation', 'prete', 'livree', 'annulee')),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  customer_phone text not null check (char_length(customer_phone) between 6 and 30),
  customer_email text check (customer_email is null or char_length(customer_email) <= 200),
  delivery text not null check (delivery in ('retrait', 'livraison')),
  address text check (address is null or char_length(address) <= 300),
  city text check (city is null or char_length(city) <= 120),
  desired_date date not null,
  payment_method text not null check (payment_method in ('wave', 'orange-money', 'especes')),
  notes text check (notes is null or char_length(notes) <= 1000),
  total integer not null check (total >= 0),
  price_is_provisional boolean not null default true,
  admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.touch_updated_at();

create policy "Les admins lisent les commandes" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "Les admins mettent à jour les commandes" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  position smallint not null,
  product_id text,
  product_name text not null,
  category text not null,
  selections jsonb not null default '{}',
  -- Options lisibles au moment de la commande : [["Matériau", "Carton"], …]
  options_text jsonb not null default '[]',
  quantity integer not null check (quantity between 1 and 99),
  unit_price integer not null check (unit_price >= 0),
  image_path text,
  image_uploaded boolean not null default false,
  image_info jsonb
);
alter table public.order_items enable row level security;
create index order_items_order_idx on public.order_items (order_id, position);

create policy "Les admins lisent les lignes de commande" on public.order_items
  for select to authenticated using ((select public.is_admin()));

-- ── Espaces de stockage ──────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('order-images', 'order-images', false, 12582912, array['image/jpeg', 'image/png']),
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('gallery', 'gallery', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Images des commandes : lecture réservée aux admins. Le dépôt se fait
-- uniquement via des liens signés à usage unique créés par le serveur.
create policy "Les admins lisent les images de commande" on storage.objects
  for select to authenticated using (bucket_id = 'order-images' and (select public.is_admin()));
create policy "Les admins suppriment les images de commande" on storage.objects
  for delete to authenticated using (bucket_id = 'order-images' and (select public.is_admin()));

-- Photos produits et galerie : lecture publique (buckets publics), écriture admin.
create policy "Les admins déposent les images publiques" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('product-images', 'gallery') and (select public.is_admin()));
create policy "Les admins modifient les images publiques" on storage.objects
  for update to authenticated
  using (bucket_id in ('product-images', 'gallery') and (select public.is_admin()));
create policy "Les admins suppriment les images publiques" on storage.objects
  for delete to authenticated
  using (bucket_id in ('product-images', 'gallery') and (select public.is_admin()));

-- ── Création atomique d'une commande (appelée par le serveur uniquement) ──
create or replace function public.place_order(p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order_id uuid;
begin
  insert into public.orders (
    reference, customer_name, customer_phone, customer_email, delivery, address, city,
    desired_date, payment_method, notes, total, price_is_provisional
  ) values (
    p_order->>'reference', p_order->>'customer_name', p_order->>'customer_phone',
    nullif(p_order->>'customer_email', ''), p_order->>'delivery',
    nullif(p_order->>'address', ''), nullif(p_order->>'city', ''),
    (p_order->>'desired_date')::date, p_order->>'payment_method',
    nullif(p_order->>'notes', ''), (p_order->>'total')::integer,
    (p_order->>'price_is_provisional')::boolean
  ) returning id into v_order_id;

  insert into public.order_items (
    order_id, position, product_id, product_name, category, selections, options_text,
    quantity, unit_price, image_path, image_info
  )
  select v_order_id, (item->>'position')::smallint, item->>'product_id', item->>'product_name',
         item->>'category', coalesce(item->'selections', '{}'::jsonb),
         coalesce(item->'options_text', '[]'::jsonb), (item->>'quantity')::integer,
         (item->>'unit_price')::integer, nullif(item->>'image_path', ''), item->'image_info'
  from jsonb_array_elements(p_items) as item;

  return v_order_id;
end;
$$;
revoke all on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;
