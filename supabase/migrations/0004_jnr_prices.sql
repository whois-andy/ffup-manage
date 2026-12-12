-- JNR prices, the same for every flavor of a puff size:
--   JNR 10K: bought at 4,80 EUR, sold at 10,00 EUR (profit 5,20 per unit)
--   JNR 18K: bought at 6,50 EUR, sold at 18,00 EUR (profit 11,50 per unit)
-- Changing a price never changes old sales: each sale keeps the price it was sold at.

update public.products p
   set purchase_price = v.purchase_price,
       selling_price  = v.selling_price,
       updated_at     = now()
  from (values
    ('JNR 10K', 4.80, 10.00),
    ('JNR 18K', 6.50, 18.00)
  ) as v (category, purchase_price, selling_price),
  public.categories c
 where c.name = v.category
   and p.category_id = c.id;
