alter table public.profiles add column if not exists temporary_password_created_at timestamptz;

create or replace function public.complete_password_change()
returns void language plpgsql security definer set search_path=public as $$
declare v_created_at timestamptz; v_auth_updated_at timestamptz;
begin
 if auth.uid() is null then raise exception 'Sesión requerida.' using errcode='42501'; end if;
 select temporary_password_created_at into v_created_at from public.profiles where id=auth.uid() and must_change_password=true;
 if v_created_at is null then return; end if;
 select updated_at into v_auth_updated_at from auth.users where id=auth.uid();
 if v_auth_updated_at is null or v_auth_updated_at<=v_created_at then
   raise exception 'Primero tenés que cambiar la contraseña temporal.' using errcode='42501';
 end if;
 update public.profiles set must_change_password=false,temporary_password_created_at=null,updated_at=now() where id=auth.uid();
end;
$$;

-- Consolidate product access by action and role, avoiding overlapping staff/admin policies.
drop policy if exists "administrator full access products" on public.products;
drop policy if exists "public read published products" on public.products;
drop policy if exists "staff can view all products" on public.products;
drop policy if exists "commercial management insert products" on public.products;
drop policy if exists "commercial management update products" on public.products;
create policy "public can view published products" on public.products for select to anon using (is_published=true);
create policy "staff can view all products" on public.products for select to authenticated using (public.current_staff_role() in ('administrator','commercial_management','seller'));
create policy "authorized staff insert products" on public.products for insert to authenticated with check (public.current_staff_role() in ('administrator','commercial_management'));
create policy "authorized staff update products" on public.products for update to authenticated using (public.current_staff_role() in ('administrator','commercial_management')) with check (public.current_staff_role() in ('administrator','commercial_management'));
create policy "only administrators delete products" on public.products for delete to authenticated using (public.current_staff_role()='administrator'::public.staff_role);

drop policy if exists "administrator full access product images" on public.product_images;
drop policy if exists "commercial management manage product images" on public.product_images;
drop policy if exists "public read images of published products" on public.product_images;
drop policy if exists "staff read product images" on public.product_images;
create policy "public can view published product images" on public.product_images for select to anon using (exists(select 1 from public.products p where p.id=product_images.product_id and p.is_published=true));
create policy "staff can view product images" on public.product_images for select to authenticated using (public.current_staff_role() in ('administrator','commercial_management','seller'));
create policy "authorized staff add product images" on public.product_images for insert to authenticated with check (public.current_staff_role() in ('administrator','commercial_management'));
create policy "authorized staff update product images" on public.product_images for update to authenticated using (public.current_staff_role() in ('administrator','commercial_management')) with check (public.current_staff_role() in ('administrator','commercial_management'));
create policy "authorized staff delete product images" on public.product_images for delete to authenticated using (public.current_staff_role() in ('administrator','commercial_management'));

drop policy if exists "administrator full access inventory movements" on public.inventory_movements;
drop policy if exists "commercial management can view inventory movements" on public.inventory_movements;
drop policy if exists "commercial management can insert inventory movements" on public.inventory_movements;
create policy "staff can view inventory movements" on public.inventory_movements for select to authenticated using (public.current_staff_role() in ('administrator','commercial_management'));
create policy "staff can insert inventory movements" on public.inventory_movements for insert to authenticated with check (
 public.current_staff_role() in ('administrator','commercial_management')
 and (public.current_staff_role()='administrator'::public.staff_role or changed_by=(select auth.uid()))
);

drop policy if exists "administrators manage product and site media" on storage.objects;
drop policy if exists "commercial managers manage product media" on storage.objects;
create policy "authorized staff manage product media" on storage.objects for all to authenticated
using (bucket_id='product-images' and public.current_staff_role() in ('administrator','commercial_management'))
with check (bucket_id='product-images' and public.current_staff_role() in ('administrator','commercial_management'));
create policy "administrators manage site media" on storage.objects for all to authenticated
using (bucket_id='site-media' and public.is_administrator())
with check (bucket_id='site-media' and public.is_administrator());
