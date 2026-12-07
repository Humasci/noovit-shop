-- CoQ10 copy leads with cellular energy (7 Dec 2026). Google Merchant Center's automated "misleading health claims"
-- check flagged the CoQ10 and Focus Stack pages; heart wording is the usual trigger in Shopping. The Focus Stack page
-- shows CoQ10's tagline and benefit line, so this one update fixes both pages.
-- Run in the Supabase SQL editor, project glwfsyjqyduqiddfugpv (Noovit, never CCUSA). Then Admin → Products → open
-- CoQ10 → Save (refreshes the shop's cache).

update products
set data = data || jsonb_build_object(
      'tagline', 'Cellular Energy Support',
      'shortBenefit', 'Supports cellular energy production.',
      'whoFor', 'Adults over 40 who want to support everyday energy. Your body makes less CoQ10 with age.',
      'benefits', '["Supports cellular energy production","Antioxidant support","One capsule a day","Ubiquinone, the form used in most studies"]'::jsonb
    ),
    updated_at = now()
where slug = 'coq10';

-- Check: one row with the new tagline.
select slug, data->>'tagline' as tagline, data->>'shortBenefit' as short_benefit from products where slug = 'coq10';
