-- iMart Devices: weekly price list, 18 Dec 2026
-- Run once in Supabase > SQL Editor. It:
--   1. saves a backup copy of the products table (products_backup_20261218),
--   2. updates the name, price and storage/SIM options of 53 products,
--   3. lists any product id below that was NOT found in your table (empty = all updated).
-- To undo:  update public.products p set name=b.name, price=b.price, storage_options=b.storage_options
--           from public.products_backup_20261218 b where p.id=b.id;

begin;

create table if not exists public.products_backup_20261218 as table public.products;
-- Backup only: no API access for the website or visitors (the SQL Editor can still read it).
alter table public.products_backup_20261218 enable row level security;

with changes(id, name, price, storage_options) as (
values
  ('bn-iphone-18-pro-512-phy', 'iPhone 18 Pro', '2030000'::jsonb, '[{"storage":"128GB","price":"TBD","badge":"Brand New","status":"available"},{"storage":"256GB","price":2030000,"badge":"Brand New","status":"available","simType":"eSIM only · Glacier"},{"storage":"512GB","price":"TBD","badge":"Brand New","status":"available"}]'::jsonb),
  ('bn-iphone-18-promax-1tb-phy', 'iPhone 18 Pro Max', '2170000'::jsonb, '[{"storage":"256GB","price":2170000,"badge":"Flagship Sealed","status":"available","simType":"eSIM only · Glacier"},{"storage":"512GB","price":2470000,"badge":"Brand New","status":"available","simType":"eSIM only · Glacier"},{"storage":"1TB","price":"TBD","badge":"Next-Gen Sealed","status":"available"}]'::jsonb),
  ('bn-iphone-17-pro-esim', 'iPhone 17 Pro (eSIM Unlocked)', '1750000'::jsonb, '[{"storage":"256GB","price":1750000,"badge":"Brand New","status":"available","simType":"eSIM only · Orange"}]'::jsonb),
  ('bn-iphone-17-promax-phy', 'iPhone 17 Pro Max (eSIM Unlocked)', '1735000'::jsonb, '[{"storage":"256GB","price":1735000,"badge":"Flagship Sealed","status":"available"},{"storage":"512GB","price":2180000,"simType":"eSIM only · Silver","badge":"Flagship Sealed","status":"available"},{"storage":"512GB","price":2080000,"simType":"eSIM only · Orange","badge":"Flagship Sealed","status":"available"}]'::jsonb),
  ('spk-jbl-flip-7', 'JBL Flip 7 Portable Speaker', '165000'::jsonb, '[{"storage":"128GB","price":165000,"badge":"JBL Audio","status":"available"}]'::jsonb),
  ('spk-jbl-charge-5', 'JBL Charge 5 Portable Speaker', '195000'::jsonb, '[{"storage":"128GB","price":195000,"badge":"JBL Audio","status":"available"}]'::jsonb),
  ('spk-jbl-charge-6', 'JBL Charge 6 Portable Speaker', '210000'::jsonb, '[{"storage":"128GB","price":210000,"badge":"JBL Audio","status":"available"}]'::jsonb),
  ('spk-onyx-studio-9', 'Harman Kardon Onyx Studio 9', '305000'::jsonb, '[{"storage":"128GB","price":305000,"badge":"Premium Audio","status":"available"}]'::jsonb),
  ('spk-jbl-boombox-4', 'JBL Boombox 4 Portable Bluetooth Speaker', '700000'::jsonb, '[{"storage":"Standard","price":700000,"badge":"Massive Bass","status":"available"}]'::jsonb),
  ('acc-airpod-5-anc', 'AirPods 5 ANC with Wireless Charging Case', '290000'::jsonb, '[{"storage":"Standard","price":290000,"badge":"Active Noise Cancelling","status":"available"}]'::jsonb),
  ('gd-iphone-7-32-gradeb', 'iPhone 7 (Grade B)', '80000'::jsonb, '[{"storage":"32GB","price":80000,"badge":"Grade B Deal","status":"available"},{"storage":"128GB","price":95000,"badge":"Grade B Deal","status":"available"}]'::jsonb),
  ('uk-iphone-7-256', 'iPhone 7', '90000'::jsonb, '[{"storage":"32GB","price":90000,"badge":"Super Saver","status":"available"},{"storage":"128GB","price":105000,"badge":"Entry Level","status":"available"},{"storage":"256GB","price":115000,"badge":"Entry Level","status":"available"}]'::jsonb),
  ('uk-iphone-8-256', 'iPhone 8', '115000'::jsonb, '[{"storage":"64GB","price":115000,"badge":"iOS 16","status":"available"},{"storage":"256GB","price":140000,"badge":"iOS 16","status":"available"}]'::jsonb),
  ('uk-iphone-se2-128', 'iPhone SE 2nd Gen (2020)', '155000'::jsonb, '[{"storage":"64GB","price":155000,"badge":"Budget","status":"available"},{"storage":"128GB","price":165000,"badge":"Compact","status":"available"}]'::jsonb),
  ('uk-iphone-se3-64', 'iPhone SE 3rd Gen (2022)', '175000'::jsonb, '[{"storage":"64GB","price":175000,"badge":"Compact 5G","status":"available"}]'::jsonb),
  ('uk-iphone-xr-256', 'iPhone XR', '220000'::jsonb, '[{"storage":"64GB","price":220000,"badge":"Budget Choice","status":"available"},{"storage":"128GB","price":255000,"badge":"Great Battery","status":"available"},{"storage":"256GB","price":265000,"badge":"Max Storage","status":"available"}]'::jsonb),
  ('uk-iphone-11-128', 'iPhone 11', '255000'::jsonb, '[{"storage":"64GB","price":255000,"badge":"Bestseller","status":"available"},{"storage":"128GB","price":290000,"badge":"Top Pick","status":"available"}]'::jsonb),
  ('uk-iphone-12-256', 'iPhone 12', '280000'::jsonb, '[{"storage":"64GB","price":280000,"badge":"Budget 5G","status":"available"},{"storage":"128GB","price":325000,"badge":"Popular","status":"available"},{"storage":"256GB","price":340000,"badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-12-pro-512', 'iPhone 12 Pro', '405000'::jsonb, '[{"storage":"128GB","price":405000,"badge":"UK Used","status":"available"},{"storage":"256GB","price":435000,"badge":"UK Used","status":"available"},{"storage":"512GB","price":450000,"badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-13-512', 'iPhone 13', '405000'::jsonb, '[{"storage":"128GB","price":405000,"badge":"Top Value","status":"available"},{"storage":"256GB","price":455000,"badge":"UK Used","status":"available"},{"storage":"512GB","price":460000,"badge":"High Storage","status":"available"}]'::jsonb),
  ('uk-iphone-14-128', 'iPhone 14', '470000'::jsonb, '[{"storage":"128GB","price":470000,"badge":"Hot Deal","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":530000,"badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-14-pro-256', 'iPhone 14 Pro', '730000'::jsonb, '[{"storage":"128GB","price":730000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"128GB","price":640000,"simType":"eSIM only","badge":"UK Used","status":"available"},{"storage":"256GB","price":780000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":690000,"simType":"eSIM only","badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-14-promax-256', 'iPhone 14 Pro Max', '790000'::jsonb, '[{"storage":"128GB","price":790000,"badge":"eSIM Special","status":"available"},{"storage":"256GB","price":900000,"badge":"Popular","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-15-128', 'iPhone 15', '680000'::jsonb, '[{"storage":"128GB","price":680000,"badge":"Best Value","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":745000,"simType":"Physical + eSIM","badge":"Best Value","status":"available"}]'::jsonb),
  ('uk-iphone-15-plus-128', 'iPhone 15 Plus', '720000'::jsonb, '[{"storage":"128GB","price":720000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":770000,"badge":"Big Battery","status":"available"}]'::jsonb),
  ('uk-iphone-15-pro-256', 'iPhone 15 Pro', '870000'::jsonb, '[{"storage":"128GB","price":870000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"128GB","price":760000,"simType":"eSIM only","badge":"UK Used","status":"available"},{"storage":"256GB","price":960000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":820000,"simType":"eSIM only","badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-15-promax-256', 'iPhone 15 Pro Max', '1040000'::jsonb, '[{"storage":"256GB","price":1040000,"badge":"Top Seller","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":890000,"simType":"eSIM only","badge":"Top Seller","status":"available"},{"storage":"512GB","price":1100000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-128-phy-black', 'iPhone 16 (Physical + eSIM - Black)', '920000'::jsonb, '[{"storage":"128GB","price":920000,"badge":"Black Edition","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-128-phy-other', 'iPhone 16 (Physical + eSIM - Colors)', '930000'::jsonb, '[{"storage":"128GB","price":930000,"badge":"Color Editions","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-256-phy', 'iPhone 16', '1000000'::jsonb, '[{"storage":"256GB","price":1000000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-128-esim-black', 'iPhone 16 (eSIM Unlocked - Black)', '800000'::jsonb, '[{"storage":"128GB","price":800000,"badge":"Great Value","status":"available","simType":"eSIM only"}]'::jsonb),
  ('uk-iphone-16-128-esim-other', 'iPhone 16 (eSIM Unlocked - Colors)', '815000'::jsonb, '[{"storage":"128GB","price":815000,"badge":"UK Used","status":"available","simType":"eSIM only"}]'::jsonb),
  ('uk-iphone-16-plus-256-phy', 'iPhone 16 Plus', '1000000'::jsonb, '[{"storage":"128GB","price":1000000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":1120000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-plus-128-esim-black', 'iPhone 16 Plus (eSIM Unlocked - Black)', '865000'::jsonb, '[{"storage":"128GB","price":865000,"badge":"eSIM Black","status":"available","simType":"eSIM only"}]'::jsonb),
  ('uk-iphone-16-plus-128-esim-other', 'iPhone 16 Plus (eSIM Unlocked - Colors)', '865000'::jsonb, '[{"storage":"128GB","price":865000,"badge":"eSIM Colors","status":"available","simType":"eSIM only"}]'::jsonb),
  ('uk-iphone-16-pro-256-phy', 'iPhone 16 Pro', '1060000'::jsonb, '[{"storage":"128GB","price":1060000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":1150000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-16-promax-256-phy', 'iPhone 16 Pro Max', '1240000'::jsonb, '[{"storage":"256GB","price":1240000,"badge":"Popular Choice","status":"available","simType":"Physical + eSIM"},{"storage":"256GB","price":1120000,"simType":"eSIM only","badge":"Popular Choice","status":"available"},{"storage":"512GB","price":1340000,"badge":"UK Used","status":"available","simType":"Physical + eSIM"}]'::jsonb),
  ('uk-iphone-17-pro-phy-esim', 'iPhone 17 Pro (Physical + eSIM)', '1600000'::jsonb, '[{"storage":"256GB","price":1600000,"badge":"UK Used","status":"available","simType":"Physical + eSIM · Blue & Orange"},{"storage":"512GB","price":1730000,"simType":"Physical + eSIM","badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-air-256-unlocked-black', 'iPhone Air (eSIM Unlocked - Black)', '1130000'::jsonb, '[{"storage":"256GB","price":1130000,"badge":"UK Used","status":"available","simType":"eSIM only"},{"storage":"512GB","price":1260000,"badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-air-256-unlocked-color', 'iPhone Air (eSIM Unlocked - Colors)', '1170000'::jsonb, '[{"storage":"256GB","price":1170000,"badge":"UK Used","status":"available","simType":"eSIM only"},{"storage":"512GB","price":1260000,"badge":"UK Used","status":"available"}]'::jsonb),
  ('uk-iphone-17-pro-esim', 'iPhone 17 Pro (eSIM - Blue & Orange)', '1460000'::jsonb, '[{"storage":"256GB","price":1460000,"badge":"UK Used","status":"available","simType":"eSIM only · Blue & Orange"}]'::jsonb),
  ('uk-iphone-17-pro-phy', 'iPhone 17 Pro (eSIM Unlocked - Silver)', '1480000'::jsonb, '[{"storage":"256GB","price":1480000,"badge":"UK Import","status":"available","simType":"eSIM only · Silver"}]'::jsonb),
  ('uk-iphone-17-promax-esim', 'iPhone 17 Pro Max (eSIM Unlocked)', '1560000'::jsonb, '[{"storage":"256GB","price":1560000,"badge":"UK Used","status":"available","simType":"eSIM only · Orange & Blue"},{"storage":"256GB","price":1600000,"simType":"eSIM only · Silver","badge":"UK Used","status":"available"},{"storage":"512GB","price":1700000,"simType":"eSIM only","badge":"UK Used","status":"available"}]'::jsonb),
  ('px-7-128', 'Google Pixel 7', '305000'::jsonb, '[{"storage":"128GB","price":305000,"badge":"Budget Pixel","status":"available"},{"storage":"256GB","price":340000,"badge":"Budget Pixel","status":"available"}]'::jsonb),
  ('px-7-pro-128', 'Google Pixel 7 Pro', '380000'::jsonb, '[{"storage":"128GB","price":380000,"badge":"Pixel 7 Pro","status":"available"}]'::jsonb),
  ('px-8-128', 'Google Pixel 8', '350000'::jsonb, '[{"storage":"128GB","price":350000,"badge":"Pixel Value","status":"available"}]'::jsonb),
  ('px-8-pro-128', 'Google Pixel 8 Pro', '490000'::jsonb, '[{"storage":"128GB","price":490000,"badge":"Best Camera Value","status":"available"}]'::jsonb),
  ('px-9-256', 'Google Pixel 9', '600000'::jsonb, '[{"storage":"128GB","price":600000,"badge":"Pixel 9","status":"available"},{"storage":"256GB","price":640000,"badge":"Pixel 9","status":"available"}]'::jsonb),
  ('px-9-pro-256', 'Google Pixel 9 Pro', '715000'::jsonb, '[{"storage":"128GB","price":715000,"badge":"Pixel Pro","status":"available"},{"storage":"256GB","price":800000,"badge":"Pixel Pro","status":"available"}]'::jsonb),
  ('px-9-pro-xl-256', 'Google Pixel 9 Pro XL', '765000'::jsonb, '[{"storage":"128GB","price":765000,"badge":"Pixel Pro","status":"available"},{"storage":"256GB","price":845000,"badge":"Pixel Flagship","status":"available"}]'::jsonb),
  ('px-10-128-esim', 'Google Pixel 10 128GB (eSIM)', '685000'::jsonb, '[{"storage":"128GB","price":685000,"badge":"Next-Gen Pixel","status":"available","simType":"eSIM only"}]'::jsonb),
  ('px-10-pro-256-esim', 'Google Pixel 10 Pro 256GB (eSIM)', '910000'::jsonb, '[{"storage":"256GB","price":910000,"badge":"Next-Gen Pro","status":"available","simType":"eSIM only"}]'::jsonb),
  ('px-10-pro-xl-256-esim', 'Google Pixel 10 Pro XL 256GB (eSIM)', '1020000'::jsonb, '[{"storage":"256GB","price":1020000,"badge":"Flagship Pixel","status":"available","simType":"eSIM only"}]'::jsonb)
),
updated as (
  update public.products p
     set name = c.name,
         price = c.price,
         storage_options = c.storage_options,
         updated_at = now()
    from changes c
   where p.id = c.id
  returning p.id
)
select c.id as not_found_id, c.name
  from changes c
 where c.id not in (select id from updated);

commit;
