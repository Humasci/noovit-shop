-- Supliful SKUs → products.supplier_sku (prepared 29 Nov 2026).
-- Run in the Supabase SQL editor, project glwfsyjqyduqiddfugpv (the Noovit project, never CCUSA).
--
-- How to use:
--   1. Paste each Supliful SKU between the quotes on its line. Leave a line as '' if you don't have that SKU yet:
--      empty lines are skipped, so the file is safe to run early and safe to re-run.
--   2. Run. The last query lists every product with its SKU so you can check.
--   3. Admin → Products → open any product → Save (refreshes the shop's cache).
--
-- Stacks need no SKU: the fulfilment export splits each stack into its bottles and uses their SKUs
-- (lib/orders/fulfilment.ts → shipLines).

update products p
set supplier_sku = btrim(v.sku),
    updated_at = now()
from (values
  ('magnesium-complex',  ''),  -- Magnesium Glycinate (90 caps)
  ('ashwagandha',        ''),  -- Ashwagandha Plus (KSM-66)
  ('lions-mane',         ''),  -- Lion's Mane
  ('coq10',              ''),  -- CoQ10
  ('turmeric-complex',   ''),  -- Platinum Turmeric
  ('creatine',           ''),  -- Creatine Monohydrate (Noovit Creatine label)
  ('creatine-for-women', ''),  -- Creatine Monohydrate (Creatine for Her label)
  ('creatine-hydration', '')   -- Creatine Hydration Powder (optional)
) as v(slug, sku)
where p.slug = v.slug
  and btrim(v.sku) <> ''
  and p.supplier_sku is distinct from btrim(v.sku);

-- Check
select slug, status, supplier_sku
from products
where slug in ('magnesium-complex', 'ashwagandha', 'lions-mane', 'coq10', 'turmeric-complex',
               'creatine', 'creatine-for-women', 'creatine-hydration')
order by slug;
