begin;

insert into public.customers (name)
select seed.name
from (values
  ('Toko Berkah'),
  ('Warung Bu Sari'),
  ('Kedai Nusantara')
) as seed(name)
where not exists (
  select 1
  from public.customers c
  where c.name = seed.name
);

insert into public.orders (
  customer_id, order_date, quantity, product_type, is_complete
)
select
  c.id, seed.order_date, seed.quantity, seed.product_type, seed.is_complete
from (values
  ('Toko Berkah', date '2026-12-15', 120::numeric, false, false),
  ('Toko Berkah', date '2026-12-15',  40::numeric, true,  true),
  ('Warung Bu Sari', date '2026-12-16', 75::numeric, false, false),
  ('Kedai Nusantara', date '2026-12-18', 50::numeric, true, false)
) as seed(customer_name, order_date, quantity, product_type, is_complete)
join public.customers c on c.name = seed.customer_name
where not exists (
  select 1
  from public.orders o
  where o.customer_id = c.id
    and o.order_date = seed.order_date
    and o.quantity = seed.quantity
    and o.product_type = seed.product_type
);

insert into public.productions (
  production_date, quantity, product_type, is_complete
)
select seed.production_date, seed.quantity, seed.product_type, seed.is_complete
from (values
  (date '2026-12-15', 100::numeric, false, false),
  (date '2026-12-15',  40::numeric, true,  true),
  (date '2026-12-16',  75::numeric, false, true),
  (date '2026-12-18',  60::numeric, true,  false)
) as seed(production_date, quantity, product_type, is_complete)
where not exists (
  select 1
  from public.productions p
  where p.production_date = seed.production_date
    and p.quantity = seed.quantity
    and p.product_type = seed.product_type
);

commit;