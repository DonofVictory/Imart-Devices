-- iMart Devices: mark phones that aren't on the 18 Dec 2026 price list as sold out
-- Run once in Supabase > SQL Editor, AFTER 2026-12-18-weekly-prices.sql.
-- Only iPhones and Pixels. Samsung, laptops, speakers, iPad and accessories are untouched.
-- Nothing is deleted: each one can be switched back to "in stock" in admin.
--   1. backs up the products table (products_backup_20261219),
--   2. marks 17 whole listings sold out,
--   3. marks 11 storage options sold out inside listings that stay in stock,
--   4. lists any id below that was NOT found in your table (empty = all done).
-- To undo:  update public.products p set status=b.status, storage_options=b.storage_options
--           from public.products_backup_20261219 b where p.id=b.id;

begin;

create table if not exists public.products_backup_20261219 as table public.products;
-- Backup only: no API access for the website or visitors (the SQL Editor can still read it).
alter table public.products_backup_20261219 enable row level security;

with listings(id) as (
values
  ('bn-iphone-17-pro-phy'),
  ('bn-iphone-air-256-unlocked'),
  ('bn-iphone-air-256-active'),
  ('gd-iphone-15-promax-256'),
  ('gd-iphone-12-pro-256-gradeb'),
  ('gd-iphone-air-256-locked'),
  ('gd-iphone-14-128-gradeb'),
  ('uk-iphone-17-promax-openbox'),
  ('uk-iphone-17-256-phy'),
  ('uk-iphone-17-promax-phy-esim'),
  ('uk-iphone-air-512-locked'),
  ('uk-iphone-15-promax-256-85bh'),
  ('uk-iphone-14-plus-256'),
  ('uk-iphone-13-pro-128'),
  ('uk-iphone-12-promax-256'),
  ('uk-iphone-11-promax-512'),
  ('uk-iphone-11-pro-512')
),
done as (
  update public.products p
     set status = 'out-of-stock', updated_at = now()
    from listings l
   where p.id = l.id
  returning p.id
)
select l.id as listing_not_found from listings l where l.id not in (select id from done);

-- Only the option with this storage is changed; everything else in the listing is kept.
with opts(id, storage) as (
values
  ('bn-iphone-17-promax-phy', '256GB'),
  ('uk-iphone-8-256', '256GB'),
  ('uk-iphone-12-256', '256GB'),
  ('uk-iphone-12-pro-512', '512GB'),
  ('uk-iphone-13-512', '512GB'),
  ('uk-iphone-14-128', '256GB'),
  ('uk-iphone-14-promax-256', '128GB'),
  ('uk-iphone-15-plus-128', '256GB'),
  ('uk-iphone-air-256-unlocked-black', '512GB'),
  ('uk-iphone-air-256-unlocked-color', '512GB'),
  ('px-9-256', '256GB')
),
done as (
  update public.products p
     set storage_options = (
           select jsonb_agg(
                    case when e->>'storage' = o.storage then e || '{"status":"out-of-stock"}'::jsonb else e end
                    order by n)
             from jsonb_array_elements(p.storage_options) with ordinality as t(e, n)
         ),
         updated_at = now()
    from opts o
   where p.id = o.id
     and p.storage_options @> jsonb_build_array(jsonb_build_object('storage', o.storage))
  returning p.id
)
select o.id as option_not_found, o.storage from opts o where o.id not in (select id from done);

commit;
