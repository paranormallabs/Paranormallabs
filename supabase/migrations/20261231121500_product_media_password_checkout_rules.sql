create or replace function public.guard_product_updates() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if public.current_staff_role() not in ('administrator'::public.staff_role,'commercial_management'::public.staff_role) then raise exception 'No tenés permisos para modificar productos.' using errcode='42501'; end if;
 if public.current_staff_role()='commercial_management'::public.staff_role then
  if new.created_by is distinct from old.created_by or new.created_at is distinct from old.created_at then raise exception 'No se puede modificar el creador ni la fecha de alta.' using errcode='42501'; end if;
  new.updated_at:=now();new.updated_by:=auth.uid();
 end if;
 return new;
end;$$;
drop policy if exists "administrators manage product and site media" on storage.objects;
create policy "administrators manage product and site media" on storage.objects for all to authenticated using (bucket_id in ('product-images','site-media') and public.is_administrator()) with check (bucket_id in ('product-images','site-media') and public.is_administrator());
drop policy if exists "commercial managers manage product media" on storage.objects;
create policy "commercial managers manage product media" on storage.objects for all to authenticated using (bucket_id='product-images' and public.current_staff_role()='commercial_management'::public.staff_role) with check (bucket_id='product-images' and public.current_staff_role()='commercial_management'::public.staff_role);
create or replace function public.is_password_change_required() returns boolean language sql stable security definer set search_path=public as $$
 select coalesce((select must_change_password from public.profiles where id=auth.uid()),false);
$$;
create or replace function public.complete_password_change() returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Sesión requerida.' using errcode='42501'; end if;
 update public.profiles set must_change_password=false,updated_at=now() where id=auth.uid();
end;$$;
revoke all on function public.is_password_change_required() from public,anon;
revoke all on function public.complete_password_change() from public,anon;
grant execute on function public.is_password_change_required() to authenticated;
grant execute on function public.complete_password_change() to authenticated;
create or replace function public.create_public_order(p_full_name text,p_email text,p_phone text,p_currency public.currency_code,p_items jsonb,p_customer_note text default null,p_address_line text default null,p_city text default null,p_region text default null,p_postal_code text default null)
returns table(order_id uuid,order_number bigint,total numeric) language plpgsql security definer set search_path=public as $$
declare v_customer_id uuid;v_order_id uuid;v_order_number bigint;v_subtotal numeric(12,2):=0;v_item jsonb;v_product public.products%rowtype;v_qty integer;v_price numeric(12,2);v_line numeric(12,2);v_recent_orders integer;
begin
 if length(trim(coalesce(p_full_name,'')))<2 or position('@' in coalesce(p_email,''))<2 or length(trim(coalesce(p_phone,'')))<5 then raise exception 'Datos de contacto incompletos.'; end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>50 then raise exception 'El carrito está vacío o contiene demasiados artículos.'; end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)),0));
 select count(*) into v_recent_orders from public.orders o join public.customers c on c.id=o.customer_id where lower(c.email)=lower(trim(p_email)) and o.created_at>now()-interval '10 minutes';
 if v_recent_orders>=5 then raise exception 'Se alcanzó el límite temporal de pedidos. Intentá nuevamente más tarde.'; end if;
 insert into public.customers(full_name,email,phone,address_line,city,department_region,postal_code) values(trim(p_full_name),lower(trim(p_email)),trim(p_phone),p_address_line,p_city,p_region,p_postal_code) returning id into v_customer_id;
 insert into public.orders(customer_id,currency,subtotal,shipping_amount,total,customer_note) values(v_customer_id,p_currency,0,0,0,p_customer_note) returning id,orders.order_number into v_order_id,v_order_number;
 for v_item in select value from jsonb_array_elements(p_items) loop
  if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then raise exception 'Producto no válido.'; end if;
  v_qty:=(v_item->>'quantity')::integer;if v_qty<1 or v_qty>100 then raise exception 'Cantidad no válida.'; end if;
  select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published=true for update;
  if not found then raise exception 'Uno de los productos ya no está disponible.'; end if;
  if v_product.availability_status not in ('in_stock','outlet') then raise exception 'El producto % requiere consulta o no está disponible.',v_product.name; end if;
  if v_product.stock_quantity<v_qty then raise exception 'Stock insuficiente para: %',v_product.name; end if;
  v_price:=case when p_currency='UYU' then case when v_product.discount_active then coalesce(v_product.discount_price_uyu,v_product.price_uyu) else v_product.price_uyu end else case when v_product.discount_active then coalesce(v_product.discount_price_usd,v_product.price_usd) else v_product.price_usd end end;
  if v_price is null then raise exception 'El producto % no tiene precio en la moneda elegida.',v_product.name; end if;
  v_line:=v_price*v_qty;v_subtotal:=v_subtotal+v_line;
  insert into public.order_items(order_id,product_id,product_name_snapshot,sku_snapshot,quantity,unit_price,line_total,department) values(v_order_id,v_product.id,v_product.name,v_product.sku,v_qty,v_price,v_line,v_product.department);
  update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product.id;
  insert into public.inventory_movements(product_id,quantity_delta,reason,order_id) values(v_product.id,-v_qty,'Pedido web',v_order_id);
 end loop;
 update public.orders set subtotal=v_subtotal,total=v_subtotal,updated_at=now() where id=v_order_id;
 return query select v_order_id,v_order_number,v_subtotal;
end;$$;
revoke all on function public.create_public_order(text,text,text,public.currency_code,jsonb,text,text,text,text,text) from public;
grant execute on function public.create_public_order(text,text,text,public.currency_code,jsonb,text,text,text,text,text) to anon,authenticated;
