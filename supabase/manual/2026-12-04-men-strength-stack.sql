-- Strength Stack for Men goes on sale (owner, 4 Dec 2026): Creatine for Men + the regular Magnesium Sleep+
-- (same capsules; Magnesium for Men has no Supliful listing). $56, like the other Strength stacks.
-- Run in the Supabase SQL editor, project glwfsyjqyduqiddfugpv (Noovit, never CCUSA).
-- Then: Admin → Products → Sync all to Stripe.

update products
set data = data || jsonb_build_object(
      'shortBenefit', 'Creatine for Men and Magnesium Sleep+ for strength, muscle and recovery.',
      'description', 'Creatine for Men (5 g creatine monohydrate a scoop) and Magnesium Sleep+ (275 mg magnesium as glycinate), together for less.',
      'ingredients', '[{"name":"Creatine for Men (1 tub)","amount":"1 × 281 g"},{"name":"Magnesium Sleep+ (1 bottle)","amount":"1 × 90 capsules"}]'::jsonb,
      'dosage', 'Creatine for Men: 1 scoop a day, any time. Magnesium Sleep+: 3 capsules after your evening meal.',
      'bundleItems', '[{"slug":"creatine-for-men","quantity":1},{"slug":"magnesium-complex","quantity":1}]'::jsonb,
      'basePrice', 56
    ),
    status = 'active',
    updated_at = now()
where slug = 'men-strength-stack';

-- Check: one row, active, the two bottles above.
select slug, status, data->>'basePrice' as price, data->'bundleItems' as bottles
from products where slug = 'men-strength-stack';
