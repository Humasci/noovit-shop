-- Creatine at $34, the same as Creatine for Her and Creatine for Men (owner, 12 Dec 2026: "$34 for all three, the price
-- agreed on 26 Nov"). The live table still had regular Creatine at $32. Run in the Supabase SQL editor, then in Admin
-- save any product (clears the catalog cache) and run the Stripe sync so checkout charges $34.
update products
set data = jsonb_set(data, '{basePrice}', to_jsonb(34)), updated_at = now()
where slug in ('creatine', 'creatine-for-women', 'creatine-for-men');

select slug, status, data->>'basePrice' as price from products
where slug in ('creatine', 'creatine-for-women', 'creatine-for-men') order by slug;
