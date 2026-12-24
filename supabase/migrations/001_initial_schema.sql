-- KoDaLi: run once in the Supabase SQL editor. Add the owner in Auth first,
-- then add that user's UUID to site_admins (instructions in README.md).
create extension if not exists pgcrypto;

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.site_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  description text not null default '', image_url text, sort_order integer not null default 0,
  is_visible boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.service_categories(id) on delete set null,
  category text not null default 'Косметологические процедуры', name text not null,
  area text not null default '', duration text not null default '', price integer not null default 0 check(price >= 0),
  price_prefix text not null default '', description text not null default '', additional_info text not null default '',
  image_url text, sort_order integer not null default 0, is_visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(), name text not null, certificate_type text not null default 'amount' check(certificate_type in ('amount','denomination','service')),
  amount integer check(amount is null or amount >= 0), service_id uuid references public.services(id) on delete set null,
  description text not null default '', image_url text, sort_order integer not null default 0,
  is_visible boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(), title text not null, description text not null default '',
  offer_type text not null default 'custom', discount_percent numeric(5,2) check(discount_percent is null or (discount_percent >= 0 and discount_percent <= 100)),
  inviter_discount_percent numeric(5,2) check(inviter_discount_percent is null or (inviter_discount_percent >= 0 and inviter_discount_percent <= 100)),
  invitee_discount_percent numeric(5,2) check(invitee_discount_percent is null or (invitee_discount_percent >= 0 and invitee_discount_percent <= 100)),
  conditions text not null default '', valid_until date, price integer check(price is null or price >= 0),
  image_url text, gallery text[] not null default '{}', sort_order integer not null default 0, is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.offers add column if not exists gallery text[] not null default '{}';
alter table public.offers add column if not exists inviter_discount_percent numeric(5,2);
alter table public.offers add column if not exists invitee_discount_percent numeric(5,2);
create table if not exists public.site_settings (
  key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(), storage_path text not null unique, public_url text not null,
  alt_text text not null default '', created_at timestamptz not null default now()
);

insert into public.service_categories(name,slug,sort_order) values
('Аппаратная косметология','apparatnaya-kosmetologiya',1),('Косметологические процедуры','kosmetologicheskie-procedury',2)
on conflict(slug) do nothing;
create unique index if not exists services_unique_price_entry on public.services(category,name,area);
insert into public.services(category,name,area,duration,price,price_prefix,description,sort_order) values
('Аппаратная косметология','Микротоки','Лицо','40 минут',1300,'','',1),
('Аппаратная косметология','Микротоки','Лицо + шея','60 минут',1500,'','',2),
('Аппаратная косметология','Микротоки','Лицо + шея + декольте','1 час 10 минут',1800,'','',3),
('Аппаратная косметология','RF-лифтинг','Лицо','40 минут',1300,'','',4),
('Аппаратная косметология','RF-лифтинг','Лицо + шея','60 минут',1500,'','',5),
('Аппаратная косметология','RF-лифтинг','Лицо + шея + декольте','1 час 10 минут',1800,'','',6),
('Аппаратная косметология','Микронидлинг','Лицо','40 минут',2000,'','',7),
('Аппаратная косметология','Микронидлинг','Лицо + шея','60 минут',2300,'','',8),
('Аппаратная косметология','Микронидлинг','Лицо + шея + декольте','1 час 20 минут',2600,'','',9),
('Аппаратная косметология','Дополнительные процедуры','Зоны по телу','Время индивидуальное',2500,'от','',10),
('Косметологические процедуры','Комбинированная чистка','','От 1,5 часа',2200,'','',11),
('Косметологические процедуры','Лечение угревой сыпи','','От 1,5 часа',2500,'','',12),
('Косметологические процедуры','Классический массаж лица','','30 минут',1200,'','',13),
('Косметологические процедуры','Маска по типу кожи','','15 минут',300,'','',14),
('Косметологические процедуры','Альгинатная маска','','15 минут',300,'','',15),
('Косметологические процедуры','Карбокситерапия + маска','','40 минут',1500,'','',16),
('Косметологические процедуры','Поверхностный пилинг (индивидуальный подбор) + маска','','',2000,'','',17),
('Косметологические процедуры','Неинвазивная пептидная DERMA-РЕКОНСТРУКЦИЯ RESVERATROL A7','','2 часа',3500,'','',18)
on conflict(category,name,area) do nothing;
insert into public.certificates(name,certificate_type,amount,description,sort_order) values
('На произвольную сумму','amount',1000,'Стоимость сертификатов — от 1 000 ₽.',1),
('Фиксированный номинал','denomination',null,'',2),
('На конкретную процедуру','service',null,'',3)
on conflict do nothing;
create unique index if not exists offers_unique_title_type on public.offers(offer_type,title);
insert into public.offers(title,description,offer_type,discount_percent,inviter_discount_percent,invitee_discount_percent,price,sort_order) values
('Первое посещение','Скидка 10% на первое посещение.','first_visit',10,null,null,null,1),
('Приведи друга','Скидка 10% каждому: пригласившему и приглашённому клиенту.','referral',null,10,10,null,2),
('Неинвазивная пептидная DERMA-РЕКОНСТРУКЦИЯ RESVERATROL A7','Курс из 5 процедур.','course',null,null,null,12500,3)
on conflict(offer_type,title) do nothing;
insert into public.site_settings(key,value) values
('identity','{"brand":"KoDaLi","subtitle":"Дом косметологии","specialist":"Наталья Зарянкова","phone":"8 908 024 88 71","address":"ул. Народная, 11В","specialist_photo":"/natalya.jpg","description":""}'::jsonb),
('homepage','{"headline":"Красота начинается с внимания к себе","description":"Дом косметологии KoDaLi — пространство заботы о коже и о себе."}'::jsonb),
('promotional_course','{"title":"Неинвазивная пептидная DERMA-РЕКОНСТРУКЦИЯ RESVERATROL A7","procedures":5,"price":12500}'::jsonb)
on conflict(key) do nothing;

alter table public.site_admins enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.certificates enable row level security;
alter table public.offers enable row level security;
alter table public.site_settings enable row level security;
alter table public.media enable row level security;
drop policy if exists "Admins manage admin list" on public.site_admins;
drop policy if exists "Admins can view own membership" on public.site_admins;
drop policy if exists "Public reads visible categories" on public.service_categories;
drop policy if exists "Admins manage categories" on public.service_categories;
drop policy if exists "Public reads visible services" on public.services;
drop policy if exists "Admins manage services" on public.services;
drop policy if exists "Public reads visible certificates" on public.certificates;
drop policy if exists "Admins manage certificates" on public.certificates;
drop policy if exists "Public reads visible offers" on public.offers;
drop policy if exists "Admins manage offers" on public.offers;
drop policy if exists "Public reads settings" on public.site_settings;
drop policy if exists "Admins manage settings" on public.site_settings;
drop policy if exists "Admins manage media metadata" on public.media;
create policy "Admins can view own membership" on public.site_admins for select to authenticated using (user_id = (select auth.uid()));
create policy "Public reads visible categories" on public.service_categories for select to anon,authenticated using (is_visible or public.is_site_admin());
create policy "Admins manage categories" on public.service_categories for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Public reads visible services" on public.services for select to anon,authenticated using (is_visible or public.is_site_admin());
create policy "Admins manage services" on public.services for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Public reads visible certificates" on public.certificates for select to anon,authenticated using (is_visible or public.is_site_admin());
create policy "Admins manage certificates" on public.certificates for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Public reads visible offers" on public.offers for select to anon,authenticated using (is_visible or public.is_site_admin());
create policy "Admins manage offers" on public.offers for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Public reads settings" on public.site_settings for select to anon,authenticated using (true);
create policy "Admins manage settings" on public.site_settings for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Admins manage media metadata" on public.media for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('kodali-media','kodali-media',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
drop policy if exists "Public can view KoDaLi media" on storage.objects;
drop policy if exists "Admins upload KoDaLi media" on storage.objects;
drop policy if exists "Admins update KoDaLi media" on storage.objects;
drop policy if exists "Admins delete KoDaLi media" on storage.objects;
create policy "Public can view KoDaLi media" on storage.objects for select to anon,authenticated using (bucket_id='kodali-media');
create policy "Admins upload KoDaLi media" on storage.objects for insert to authenticated with check (bucket_id='kodali-media' and public.is_site_admin());
create policy "Admins update KoDaLi media" on storage.objects for update to authenticated using (bucket_id='kodali-media' and public.is_site_admin()) with check (bucket_id='kodali-media' and public.is_site_admin());
create policy "Admins delete KoDaLi media" on storage.objects for delete to authenticated using (bucket_id='kodali-media' and public.is_site_admin());
