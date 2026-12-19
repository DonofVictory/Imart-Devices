-- iMart Devices: new Samsung photos (S23, S23 Plus, S23 Ultra, S25, S25 Plus, Z Fold 5, Z Fold 7)
-- Run once in Supabase > SQL Editor, AFTER the photos are deployed (commit and push first).
-- Only the photo of each listing changes. The result lists any id not found (empty = all done).

with photos(id, image) as (
values
  ('sam-s23-256', '/images/samsung_galaxy_s23.avif'),
  ('bn-sam-s23-128gb', '/images/samsung_galaxy_s23.avif'),
  ('sam-s23-plus-256', '/images/samsung_galaxy_s23+.avif'),
  ('bn-sam-s23-plus-256gb', '/images/samsung_galaxy_s23+.avif'),
  ('sam-s23-ultra-256gb', '/images/samsung_galaxy_s23U.avif'),
  ('bn-sam-s23-ultra-256gb', '/images/samsung_galaxy_s23U.avif'),
  ('sam-s25-256gb', '/images/samsung_galaxy_s25.avif'),
  ('bn-sam-s25-256gb', '/images/samsung_galaxy_s25.avif'),
  ('sam-s25-plus-256gb', '/images/samsung_galaxy_s25+.avif'),
  ('bn-sam-s25-plus-256gb', '/images/samsung_galaxy_s25+.avif'),
  ('sam-z-fold-5-256gb', '/images/Galaxy_Z_fold5.avif'),
  ('bn-sam-z-fold-5-256gb', '/images/Galaxy_Z_fold5.avif'),
  ('sam-z-fold-7-256gb', '/images/Galaxy_Z_fold7.avif'),
  ('bn-sam-z-fold-7-256gb', '/images/Galaxy_Z_fold7.avif')
),
done as (
  update public.products p
     set image = ph.image, updated_at = now()
    from photos ph
   where p.id = ph.id
  returning p.id
)
select ph.id as not_found_id from photos ph where ph.id not in (select id from done);
