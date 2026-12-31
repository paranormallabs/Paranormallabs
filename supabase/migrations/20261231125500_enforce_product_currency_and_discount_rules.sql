alter table public.products drop constraint if exists products_currency_price_check;
alter table public.products add constraint products_currency_price_check check (
 (currency='UYU'::public.currency_code and price_uyu is not null and price_usd is null)
 or (currency='USD'::public.currency_code and price_usd is not null and price_uyu is null)
);
alter table public.products drop constraint if exists products_active_discount_check;
alter table public.products add constraint products_active_discount_check check (
 not discount_active or
 (currency='UYU'::public.currency_code and discount_price_uyu is not null and discount_price_uyu<price_uyu)
 or (currency='USD'::public.currency_code and discount_price_usd is not null and discount_price_usd<price_usd)
);
alter table public.products drop constraint if exists products_visible_departments_not_empty;
alter table public.products add constraint products_visible_departments_not_empty check (cardinality(visible_departments)>0);