-- Real photos (sent by the owner) replace the plain stand-ins for five 18K flavors:
-- Peach Mango Pineapple, Frosted Mint Burst, Sparkling Cherry, Watermelon Rooty Fizz, Strawberry Redbull.
-- Same file names; the new ?v=2 makes phones load the new picture instead of the old one.

update public.products p
   set image_url = 'https://whois-andy.github.io/ffup-manage/products/' || v.file || '.webp?v=2',
       updated_at = now()
  from (values
    ('Peach Mango Pineapple', 'jnr-18k-peach-mango-pineapple'),
    ('Frosted Mint Burst',    'jnr-18k-frosted-mint-burst'),
    ('Sparkling Cherry',      'jnr-18k-sparkling-cherry'),
    ('Watermelon Rooty Fizz', 'jnr-18k-watermelon-rooty-fizz'),
    ('Strawberry Redbull',    'jnr-18k-strawberry-redbull')
  ) as v (flavor, file),
  public.categories c
 where c.name = 'JNR 18K'
   and p.category_id = c.id
   and p.name = 'JNR 18K'
   and p.flavor = v.flavor
   and p.image_url like 'https://whois-andy.github.io/ffup-manage/products/%';
