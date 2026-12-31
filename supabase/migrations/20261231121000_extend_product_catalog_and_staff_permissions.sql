alter table public.products
  add column if not exists model text,
  add column if not exists brand text,
  add column if not exists warranty text,
  add column if not exists video_url text,
  add column if not exists currency public.currency_code not null default 'UYU',
  add column if not exists availability_status text not null default 'in_stock',
  add column if not exists visible_departments public.department_code[] not null default array['paranormal']::public.department_code[],
  add column if not exists discount_active boolean not null default false,
  add column if not exists discount_price_uyu numeric,
  add column if not exists discount_price_usd numeric;
update public.products set visible_departments = array[department]::public.department_code[] where visible_departments = array['paranormal']::public.department_code[] and department <> 'paranormal';
alter table public.products add constraint products_availability_status_check check (availability_status in ('in_stock','consult','out_of_stock','outlet','discontinued'));
alter table public.products add constraint products_discount_price_uyu_check check (discount_price_uyu is null or discount_price_uyu >= 0);
alter table public.products add constraint products_discount_price_usd_check check (discount_price_usd is null or discount_price_usd >= 0);
alter table public.products add constraint products_video_url_check check (video_url is null or video_url ~* '^https?://(www\.)?(youtube\.com|youtu\.be)/');
alter table public.profiles add column if not exists must_change_password boolean not null default false;
drop policy if exists "staff can view all products" on public.products;
create policy "staff can view all products" on public.products for select to authenticated using (public.current_staff_role() in ('administrator','commercial_management','seller'));
drop policy if exists "commercial management insert products" on public.products;
create policy "commercial management insert products" on public.products for insert to authenticated with check (public.current_staff_role() in ('administrator','commercial_management'));
drop policy if exists "commercial management update products" on public.products;
create policy "commercial management update products" on public.products for update to authenticated using (public.current_staff_role() in ('administrator','commercial_management')) with check (public.current_staff_role() in ('administrator','commercial_management'));
drop policy if exists "commercial management manage product images" on public.product_images;
create policy "commercial management manage product images" on public.product_images for all to authenticated using (public.current_staff_role() in ('administrator','commercial_management')) with check (public.current_staff_role() in ('administrator','commercial_management'));
drop policy if exists "staff read product images" on public.product_images;
create policy "staff read product images" on public.product_images for select to authenticated using (public.current_staff_role() in ('administrator','commercial_management','seller'));
create or replace function public.guard_commercial_product_updates() returns trigger language plpgsql security invoker set search_path=public as $$
begin
 if public.current_staff_role()='commercial_management'::public.staff_role then
  if new.created_by is distinct from old.created_by then raise exception 'No se puede cambiar el creador del producto' using errcode='42501'; end if;
  new.updated_at:=now();new.updated_by:=auth.uid();
 end if;
 return new;
end;$$;
create or replace function public.enforce_product_image_limit() returns trigger language plpgsql security invoker set search_path=public as $$
begin
 if (select count(*) from public.product_images where product_id=new.product_id and id is distinct from new.id)>=4 then raise exception 'Cada producto admite un máximo de cuatro imágenes' using errcode='23514'; end if;
 return new;
end;$$;
drop trigger if exists product_image_limit on public.product_images;
create trigger product_image_limit before insert or update of product_id on public.product_images for each row execute function public.enforce_product_image_limit();
revoke all on function public.enforce_product_image_limit() from public,anon,authenticated;
