update public.products set currency='USD' where price_uyu is null and price_usd is not null;
alter table public.products add constraint products_discount_uyu_below_price check (discount_price_uyu is null or (price_uyu is not null and discount_price_uyu<price_uyu));
alter table public.products add constraint products_discount_usd_below_price check (discount_price_usd is null or (price_usd is not null and discount_price_usd<price_usd));
