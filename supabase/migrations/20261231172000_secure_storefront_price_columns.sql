drop view if exists public.products_storefront;
drop policy if exists "public can view published products" on public.products;
drop policy if exists "public read published products" on public.products;
create policy "public can view published products" on public.products for select to anon,authenticated using (is_published=true);

drop policy if exists "authenticated can view published product images" on public.product_images;
create policy "authenticated can view published product images" on public.product_images for select to authenticated
using (exists(select 1 from public.products p where p.id=product_images.product_id and p.is_published=true));

revoke select on table public.products from public,anon,authenticated;
grant select (id,department,category_id,sku,slug,name,short_description,description,stock_quantity,is_published,is_featured,sort_order,created_by,updated_by,created_at,updated_at,model,brand,warranty,video_url,currency,availability_status,visible_departments,box_contents,public_code) on public.products to anon,authenticated;

create or replace function public.can_view_prices()
returns boolean language sql stable security invoker set search_path=public as $$
 select coalesce((select p.is_active and not p.must_change_password and p.role in ('administrator'::public.staff_role,'commercial_management'::public.staff_role,'seller'::public.staff_role,'customer'::public.staff_role) from public.profiles p where p.id=(select auth.uid())),false);
$$;
revoke all on function public.can_view_prices() from public,anon;
grant execute on function public.can_view_prices() to authenticated;
drop policy if exists "users can read own profile" on public.profiles;
create policy "users can read own profile" on public.profiles for select to authenticated using (id=(select auth.uid()));

create or replace function public.get_product_price_data(p_product_ids uuid[] default null)
returns table(product_id uuid,price_uyu numeric,price_usd numeric,currency public.currency_code,discount_active boolean,discount_price_uyu numeric,discount_price_usd numeric)
language plpgsql stable security definer set search_path=public as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_active and not p.must_change_password and p.role in ('administrator'::public.staff_role,'commercial_management'::public.staff_role,'seller'::public.staff_role,'customer'::public.staff_role)) then
  raise exception 'No tenés permiso para consultar los precios.' using errcode='42501';
 end if;
 return query select p.id,p.price_uyu,p.price_usd,p.currency,p.discount_active,p.discount_price_uyu,p.discount_price_usd from public.products p where p_product_ids is null or p.id=any(p_product_ids);
end;
$$;
revoke all on function public.get_product_price_data(uuid[]) from public,anon;
grant execute on function public.get_product_price_data(uuid[]) to authenticated;

create view public.products_storefront with (security_invoker=true,security_barrier=true) as
select p.id,p.department,p.category_id,p.sku,p.slug,p.name,p.short_description,p.description,p.stock_quantity,p.is_published,p.is_featured,p.sort_order,p.created_at,p.updated_at,p.model,p.brand,p.warranty,p.video_url,p.currency,p.availability_status,p.visible_departments,p.box_contents,p.public_code,
 case when c.id is null then null else jsonb_build_object('name',c.name) end as categories,
 coalesce((select jsonb_agg(jsonb_build_object('id',pi.id,'storage_path',pi.storage_path,'alt_text',pi.alt_text,'is_primary',pi.is_primary,'sort_order',pi.sort_order) order by pi.is_primary desc,pi.sort_order) from public.product_images pi where pi.product_id=p.id),'[]'::jsonb) as product_images
from public.products p left join public.categories c on c.id=p.category_id where p.is_published=true;
grant select on public.products_storefront to anon,authenticated;
