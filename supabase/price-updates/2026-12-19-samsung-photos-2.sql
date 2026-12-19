-- iMart Devices: new Samsung photos (S24, S24 Plus, Z Fold 3, 4 and 6, S21 FE, S21 Plus, S21 Ultra)
-- Run once in Supabase > SQL Editor, AFTER the photos are deployed (commit and push first).
-- Only the photo of each listing changes. The result lists any id not found (empty = all done).

with photos(id, image) as (
values
  ('sam-s24-256', '/images/samsung_galaxy_s24.jpg'),
  ('bn-sam-s24-128gb', '/images/samsung_galaxy_s24.jpg'),
  ('sam-s24-plus-256gb', '/images/samsung-galaxy-s24-plus.jpg'),
  ('bn-sam-s24-plus-256gb', '/images/samsung-galaxy-s24-plus.jpg'),
  ('sam-z-fold-4-256gb', '/images/samsung_galaxy_zfold4.jpg'),
  ('bn-sam-z-fold-4-256gb', '/images/samsung_galaxy_zfold4.jpg'),
  ('sam-z-fold-6-256gb', '/images/Samsung-Galaxy-Z-Fold6.jpg'),
  ('bn-sam-z-fold-6-256gb', '/images/Samsung-Galaxy-Z-Fold6.jpg'),
  ('sam-z-fold-3-256gb', '/images/galaxy-z-fold3-square.jpg'),
  ('bn-sam-z-fold-3-256gb', '/images/galaxy-z-fold3-square.jpg'),
  ('sam-s21-fe-128', '/images/samsung-galaxy-s21-fe.jpg'),
  ('sam-s21-plus-128', '/images/samsung_galaxy_s21-plus.jpg'),
  ('bn-sam-s21-plus-128gb', '/images/samsung_galaxy_s21-plus.jpg'),
  ('sam-s21-ultra-256', '/images/samsung_galaxy_s21U.jpg'),
  ('bn-sam-s21-ultra-128gb', '/images/samsung_galaxy_s21U.jpg')
),
done as (
  update public.products p
     set image = ph.image, updated_at = now()
    from photos ph
   where p.id = ph.id
  returning p.id
)
select ph.id as not_found_id from photos ph where ph.id not in (select id from done);
