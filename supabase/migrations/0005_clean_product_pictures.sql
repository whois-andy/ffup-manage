-- Clean product pictures: only the vape, same size and position for every flavor.
-- The files live in this repo (public/products/) and are published with the app on GitHub Pages.
-- Made with scripts/product-pictures/ from the vapeseurope.com product photos (background, fruit and box removed).
-- 8 flavors have no photo online yet; they get a plain picture of the same model in the flavor's colours:
--   18K Peach Mango Pineapple, Frosted Mint Burst, Sparkling Cherry, Blue Cocoa Mousseux,
--   Watermelon Rooty Fizz, Strawberry Redbull, Redbull Classic; 10K Strawberry Grape.
-- A picture uploaded later in the app simply replaces these.

update public.products p
   set image_url = 'https://whois-andy.github.io/ffup-manage/products/' || v.file || '.webp?v=1',
       updated_at = now()
  from (values
  ('JNR 18K', 'Peach Mango Pineapple', 'jnr-18k-peach-mango-pineapple'),
  ('JNR 18K', 'Cherry Peach Lemonade', 'jnr-18k-cherry-peach-lemonade'),
  ('JNR 18K', 'Triple Melon', 'jnr-18k-triple-melon'),
  ('JNR 18K', 'White Peach Razz', 'jnr-18k-white-peach-razz'),
  ('JNR 18K', 'Strawberry Banana', 'jnr-18k-strawberry-banana'),
  ('JNR 18K', 'Mixed Berries', 'jnr-18k-mixed-berries'),
  ('JNR 18K', 'Lady Killa', 'jnr-18k-lady-killa'),
  ('JNR 18K', 'Sour Apple Ice', 'jnr-18k-sour-apple-ice'),
  ('JNR 18K', 'Watermelon Lychee', 'jnr-18k-watermelon-lychee'),
  ('JNR 18K', 'Frosted Mint Burst', 'jnr-18k-frosted-mint-burst'),
  ('JNR 18K', 'Cool Mint', 'jnr-18k-cool-mint'),
  ('JNR 18K', 'Sparkling Cherry', 'jnr-18k-sparkling-cherry'),
  ('JNR 18K', 'Cherry Watermelon Freeze', 'jnr-18k-cherry-watermelon-freeze'),
  ('JNR 18K', 'Gummy Bear', 'jnr-18k-gummy-bear'),
  ('JNR 18K', 'Blue Cocoa Mousseux', 'jnr-18k-blue-cocoa-mousseux'),
  ('JNR 18K', 'Watermelon Rooty Fizz', 'jnr-18k-watermelon-rooty-fizz'),
  ('JNR 18K', 'Hawaii', 'jnr-18k-hawaii'),
  ('JNR 18K', 'Strawberry Kiwi', 'jnr-18k-strawberry-kiwi'),
  ('JNR 18K', 'Strawberry Redbull', 'jnr-18k-strawberry-redbull'),
  ('JNR 18K', 'Cherry Cola', 'jnr-18k-cherry-cola'),
  ('JNR 18K', 'Passion Fruit Kiwi', 'jnr-18k-passion-fruit-kiwi'),
  ('JNR 18K', 'Redbull Classic', 'jnr-18k-redbull-classic'),
  ('JNR 10K', 'Tropical Punch', 'jnr-10k-tropical-punch'),
  ('JNR 10K', 'Fizzy Cherry Cola', 'jnr-10k-fizzy-cherry-cola'),
  ('JNR 10K', 'Strawberry Pomegranate', 'jnr-10k-strawberry-pomegranate'),
  ('JNR 10K', 'Blue Razz Cherry', 'jnr-10k-blue-razz-cherry'),
  ('JNR 10K', 'Watermelon Ice', 'jnr-10k-watermelon-ice'),
  ('JNR 10K', 'Banana Ice', 'jnr-10k-banana-ice'),
  ('JNR 10K', 'Strawberry Raspberry Ice', 'jnr-10k-strawberry-raspberry-ice'),
  ('JNR 10K', 'Watermelon Lychee', 'jnr-10k-watermelon-lychee'),
  ('JNR 10K', 'Tropicana Zest', 'jnr-10k-tropicana-zest'),
  ('JNR 10K', 'Double Apple', 'jnr-10k-double-apple'),
  ('JNR 10K', 'Mixed Berry', 'jnr-10k-mixed-berry'),
  ('JNR 10K', 'Strawberry Grape', 'jnr-10k-strawberry-grape'),
  ('JNR 10K', 'Lush Ice', 'jnr-10k-lush-ice'),
  ('JNR 10K', 'Gummy Bear', 'jnr-10k-gummy-bear'),
  ('JNR 10K', 'Sunny Fruit Sparkling', 'jnr-10k-sunny-fruit-sparkling'),
  ('JNR 10K', 'Strawberry Ice', 'jnr-10k-strawberry-ice'),
  ('JNR 10K', 'Cherry Berry', 'jnr-10k-cherry-berry'),
  ('JNR 10K', 'Blueberry Kiwi', 'jnr-10k-blueberry-kiwi'),
  ('JNR 10K', 'Kiwi Passion Fruit Guava', 'jnr-10k-kiwi-passion-fruit-guava'),
  ('JNR 10K', 'Cola Ice', 'jnr-10k-cola-ice')
  ) as v (category, flavor, file),
  public.categories c
 where c.name = v.category
   and p.category_id = c.id
   and p.name = v.category
   and p.flavor = v.flavor;
