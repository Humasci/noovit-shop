-- Supliful SKUs → products.supplier_sku (prepared 29 Nov 2026; filled 4 Dec with the owner's custom SKU IDs in Supliful).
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
  ('magnesium-complex',  'NV-MAG-90'),  -- Magnesium Glycinate (90 caps)
  ('ashwagandha',        'NV-ASH-60'),  -- Ashwagandha Plus (KSM-66)
  ('lions-mane',         'NV-LION-60'),  -- Lion's Mane
  ('coq10',              'NV-COQ10-30'),  -- CoQ10
  ('turmeric-complex',   'NV-TURM-60'),  -- Platinum Turmeric
  ('creatine',           'NV-CREA-281'),  -- Creatine Monohydrate (Noovit Creatine label)
  ('creatine-for-women', 'NV-CREAHER-281'),  -- Creatine Monohydrate (Creatine for Her label)
  ('creatine-for-men',   'NV-CREAHIM-281'),  -- Creatine Monohydrate (Creatine for Men label, 4 Dec)
  ('creatine-hydration', 'NV-HYD-300')   -- Creatine Hydration Powder (optional)
) as v(slug, sku)
where p.slug = v.slug
  and btrim(v.sku) <> ''
  and p.supplier_sku is distinct from btrim(v.sku);

-- Creatine for Men (4 Dec): now set up in Supliful with its label, so it goes on sale like the others.
update products set status = 'active', updated_at = now() where slug = 'creatine-for-men' and status <> 'active';

-- Check
select slug, status, supplier_sku
from products
where slug in ('magnesium-complex', 'ashwagandha', 'lions-mane', 'coq10', 'turmeric-complex',
               'creatine', 'creatine-for-women', 'creatine-for-men', 'creatine-hydration')
order by slug;
