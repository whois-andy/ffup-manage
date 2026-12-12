-- The starting JNR catalogue: 22 flavors of JNR 18K (Falcon X 18000) and 20 of JNR 10K (Alien 10000).
-- Prices and stock start at 0: the admin sets them in the app (Produktet > Ndrysho, and + Stoku
-- so the purchase is recorded). A product with 0 stock is shown as "out of stock" and cannot be sold.
-- Pictures come from jnrpuff.com; the flavors without a picture there get one uploaded from the app.

insert into public.categories (name) values ('JNR 18K'), ('JNR 10K')
on conflict (name) do nothing;

insert into public.products (category_id, name, flavor, image_url, purchase_price, selling_price, stock)
select c.id, v.category, v.flavor, v.image_url, 0, 0, 0
from (values
  ('JNR 18K', 'Peach Mango Pineapple', null),
  ('JNR 18K', 'Cherry Peach Lemonade', null),
  ('JNR 18K', 'Triple Melon', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Triple-Melon.jpg'),
  ('JNR 18K', 'White Peach Razz', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-White-Peach-Razz.jpg'),
  ('JNR 18K', 'Strawberry Banana', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Strawberry-Banana.jpg'),
  ('JNR 18K', 'Mixed Berries', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Mixed-Berries.jpg'),
  ('JNR 18K', 'Lady Killa', null),
  ('JNR 18K', 'Sour Apple Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Sour-Apple-Ice.jpg'),
  ('JNR 18K', 'Watermelon Lychee', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-watermelon-Lychee.jpg'),
  ('JNR 18K', 'Frosted Mint Burst', null),
  ('JNR 18K', 'Cool Mint', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Cool-Mint.jpg'),
  ('JNR 18K', 'Sparkling Cherry', null),
  ('JNR 18K', 'Cherry Watermelon Freeze', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Cherry-Watermelon-Freeze.jpg'),
  ('JNR 18K', 'Gummy Bear', null),
  ('JNR 18K', 'Blue Cocoa Mousseux', null),
  ('JNR 18K', 'Watermelon Rooty Fizz', null),
  ('JNR 18K', 'Hawaii', null),
  ('JNR 18K', 'Strawberry Kiwi', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Strawberry-Kiwi.jpg'),
  ('JNR 18K', 'Strawberry Redbull', null),
  ('JNR 18K', 'Cherry Cola', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Cherry-Cola.jpg'),
  ('JNR 18K', 'Passion Fruit Kiwi', 'https://jnrpuff.com/wp-content/uploads/2025/04/jnr-falcon-x-18k-puff-18000-Passion-Fruit-Kiwi.jpg'),
  ('JNR 18K', 'Redbull Classic', null),
  ('JNR 10K', 'Tropical Punch', 'https://jnrpuff.com/wp-content/uploads/2025/04/TROPICAL-PUNCH-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Fizzy Cherry Cola', 'https://jnrpuff.com/wp-content/uploads/2025/04/FIZZY-CHERRY-COLA-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Strawberry Pomegranate', 'https://jnrpuff.com/wp-content/uploads/2025/04/STRAWBERRY-POMMEGRANATE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Blue Razz Cherry', 'https://jnrpuff.com/wp-content/uploads/2025/04/BLUE-RAZZ-CHERRY-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Watermelon Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/Watermelon-Ice-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Banana Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/BANANA-ICE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Strawberry Raspberry Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/STRAWBERRY-RASPBERRY-ICE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Watermelon Lychee', 'https://jnrpuff.com/wp-content/uploads/2025/04/WATERMELON-LYCHEE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Tropicana Zest', null),
  ('JNR 10K', 'Double Apple', 'https://jnrpuff.com/wp-content/uploads/2025/04/DOUBLE-APPLE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Mixed Berry', 'https://jnrpuff.com/wp-content/uploads/2025/04/MIXED-BERRY-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Strawberry Grape', null),
  ('JNR 10K', 'Lush Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/LUSH-ICE-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Gummy Bear', 'https://jnrpuff.com/wp-content/uploads/2025/04/GUMMY-BEAR-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Sunny Fruit Sparkling', null),
  ('JNR 10K', 'Strawberry Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/Strawberry-Ice-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Cherry Berry', 'https://jnrpuff.com/wp-content/uploads/2025/04/CHERRY-BERRY-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Blueberry Kiwi', 'https://jnrpuff.com/wp-content/uploads/2025/04/BLUEBERRY-KIWI-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Kiwi Passion Fruit Guava', 'https://jnrpuff.com/wp-content/uploads/2025/04/kiwi-passion-fruit-guava-JNR-ALIEN-10000-puffs.jpg'),
  ('JNR 10K', 'Cola Ice', 'https://jnrpuff.com/wp-content/uploads/2025/04/COLA-ICE-JNR-ALIEN-10000-puffs.jpg')
) as v (category, flavor, image_url)
join public.categories c on c.name = v.category
where not exists (
  select 1 from public.products p where p.name = v.category and p.flavor = v.flavor
);
