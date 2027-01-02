-- Allow checkout/cancellation routines to change only stock while preserving
-- the staff-only restriction for all ordinary product edits.
create or replace function public.guard_product_updates()
returns trigger language plpgsql security definer set search_path=public as $function$
begin
  if current_setting('paranormal_labs.order_stock_update', true) = 'on' then
    if (to_jsonb(new) - array['stock_quantity','updated_at']) is distinct from
       (to_jsonb(old) - array['stock_quantity','updated_at']) then
      raise exception 'La operación de pedido solo puede modificar el stock.' using errcode='42501';
    end if;
    new.updated_at := now();
    return new;
  end if;
  if public.current_staff_role() not in ('administrator'::public.staff_role,'commercial_management'::public.staff_role) then
    raise exception 'No tenés permisos para modificar productos.' using errcode='42501';
  end if;
  if public.current_staff_role() = 'commercial_management'::public.staff_role then
    if new.created_by is distinct from old.created_by or new.created_at is distinct from old.created_at then
      raise exception 'No se puede modificar el creador ni la fecha de alta.' using errcode='42501';
    end if;
    new.updated_at := now();
    new.updated_by := auth.uid();
  end if;
  return new;
end;
$function$;

create or replace function public.create_public_order(
 p_full_name text,p_email text,p_phone text,p_currency public.currency_code,p_items jsonb,
 p_customer_note text default null,p_address_line text default null,p_city text default null,p_region text default null,p_postal_code text default null
)
returns table(order_id uuid,order_number bigint,total numeric)
language plpgsql security definer set search_path=public as $function$
declare v_customer_id uuid; v_order_id uuid; v_order_number bigint; v_subtotal numeric(12,2):=0; v_item jsonb; v_product public.products%rowtype; v_qty integer; v_price numeric(12,2); v_line numeric(12,2); v_recent_orders integer; v_auth_email text;
begin
 if auth.uid() is null or not public.can_view_prices() then raise exception 'Necesitás una cuenta de cliente aprobada o una cuenta de personal activa para realizar pedidos.' using errcode='42501'; end if;
 v_auth_email:=lower(coalesce(auth.jwt()->>'email',''));
 if v_auth_email='' or lower(trim(coalesce(p_email,'')))<>v_auth_email then raise exception 'El correo del pedido debe coincidir con el correo de tu cuenta.' using errcode='42501'; end if;
 if length(trim(coalesce(p_full_name,'')))<2 or position('@' in coalesce(p_email,''))<2 or length(trim(coalesce(p_phone,'')))<5 then raise exception 'Datos de contacto incompletos.'; end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>50 then raise exception 'El carrito está vacío o contiene demasiados artículos.'; end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)),0));
 select count(*) into v_recent_orders from public.orders o join public.customers c on c.id=o.customer_id where lower(c.email)=lower(trim(p_email)) and o.created_at>now()-interval '10 minutes';
 if v_recent_orders>=5 then raise exception 'Se alcanzó el límite temporal de pedidos. Intentá nuevamente más tarde.'; end if;
 insert into public.customers(full_name,email,phone,address_line,city,department_region,postal_code) values(trim(p_full_name),lower(trim(p_email)),trim(p_phone),p_address_line,p_city,p_region,p_postal_code) returning id into v_customer_id;
 insert into public.orders(customer_id,currency,subtotal,shipping_amount,total,customer_note) values(v_customer_id,p_currency,0,0,0,p_customer_note) returning id,orders.order_number into v_order_id,v_order_number;
 perform set_config('paranormal_labs.order_stock_update','on',true);
 for v_item in select value from jsonb_array_elements(p_items) loop
  if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then raise exception 'Producto no válido.'; end if;
  v_qty:=(v_item->>'quantity')::integer; if v_qty<1 or v_qty>100 then raise exception 'Cantidad no válida.'; end if;
  select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published=true for update;
  if not found then raise exception 'Uno de los productos ya no está disponible.'; end if;
  if v_product.stock_quantity<v_qty then raise exception 'Stock insuficiente para: %',v_product.name; end if;
  if v_product.currency<>p_currency then raise exception 'La moneda del producto % no coincide con el pedido.',v_product.name; end if;
  v_price:=case when p_currency='UYU' then v_product.price_uyu else v_product.price_usd end;
  if v_price is null then raise exception 'El producto % no tiene precio en la moneda elegida.',v_product.name; end if;
  if v_product.discount_active then if p_currency='UYU' then v_price:=coalesce(v_product.discount_price_uyu,v_price); else v_price:=coalesce(v_product.discount_price_usd,v_price); end if; end if;
  v_line:=v_price*v_qty; v_subtotal:=v_subtotal+v_line;
  insert into public.order_items(order_id,product_id,product_name_snapshot,sku_snapshot,quantity,unit_price,line_total,department) values(v_order_id,v_product.id,v_product.name,v_product.sku,v_qty,v_price,v_line,v_product.department);
  update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product.id;
  insert into public.inventory_movements(product_id,quantity_delta,reason,order_id) values(v_product.id,-v_qty,'Pedido web',v_order_id);
 end loop;
 update public.orders set subtotal=v_subtotal,total=v_subtotal,updated_at=now() where id=v_order_id;
 return query select v_order_id,v_order_number,v_subtotal;
end;
$function$;

create or replace function public.create_public_orders(
 p_full_name text,p_email text,p_phone text,p_items jsonb,
 p_customer_note text default null,p_address_line text default null,p_city text default null,p_region text default null,p_postal_code text default null
)
returns table(order_id uuid,order_number bigint,total numeric,currency public.currency_code)
language plpgsql security definer set search_path=public as $function$
declare v_currency public.currency_code; v_group_items jsonb;
begin
 if auth.uid() is null or not public.can_view_prices() then
   raise exception 'Necesitás una cuenta de cliente aprobada o una cuenta de personal activa para realizar pedidos.' using errcode='42501';
 end if;
 if lower(trim(coalesce(p_email,'')))<>lower(coalesce(auth.jwt()->>'email','')) then
   raise exception 'El correo del pedido debe coincidir con el correo de tu cuenta.' using errcode='42501';
 end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>50 then
   raise exception 'El carrito está vacío o contiene demasiados artículos.';
 end if;
 if exists (
   select 1 from jsonb_array_elements(p_items) e(value)
   left join public.products p on
     case when coalesce(e.value->>'product_id','') ~* '^[0-9a-f-]{36}$'
       then p.id=(e.value->>'product_id')::uuid else false end
   where p.id is null or p.is_published is not true
 ) then raise exception 'Uno de los productos ya no está disponible.'; end if;
 for v_currency in
   select distinct p.currency from jsonb_array_elements(p_items) e(value)
   join public.products p on p.id=(e.value->>'product_id')::uuid order by p.currency
 loop
   select jsonb_agg(jsonb_build_object('product_id',x.product_id,'quantity',x.quantity))
   into v_group_items
   from (
     select (e.value->>'product_id')::uuid as product_id,
            sum((e.value->>'quantity')::integer)::integer as quantity
     from jsonb_array_elements(p_items) e(value)
     join public.products p on p.id=(e.value->>'product_id')::uuid
     where p.currency=v_currency
     group by (e.value->>'product_id')::uuid
   ) x;
   return query
   select o.order_id,o.order_number,o.total,v_currency
   from public.create_public_order(p_full_name,p_email,p_phone,v_currency,v_group_items,p_customer_note,p_address_line,p_city,p_region,p_postal_code) o;
 end loop;
end;
$function$;
revoke all on function public.create_public_orders(text,text,text,jsonb,text,text,text,text,text) from public,anon;
grant execute on function public.create_public_orders(text,text,text,jsonb,text,text,text,text,text) to authenticated;

create or replace function public.cancel_public_order(p_order_number bigint,p_email text,p_phone text)
returns table(order_number bigint,tracking_code text,status public.order_status)
language plpgsql security definer set search_path=pg_catalog,public as $function$
declare v_order public.orders%rowtype; v_item record;
begin
 if p_order_number is null or length(trim(coalesce(p_email,'')))<5 or length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'))<5 then
  raise exception 'Ingresá los tres datos solicitados.';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email))||':'||p_order_number::text,0));
 select o.* into v_order from public.orders o join public.customers c on c.id=o.customer_id
 where o.order_number=p_order_number and lower(c.email)=lower(trim(p_email))
 and regexp_replace(c.phone,'[^0-9]','','g')=regexp_replace(p_phone,'[^0-9]','','g')
 for update of o;
 if not found then raise exception 'No encontramos un pedido con esos datos.'; end if;
 if v_order.status<>'pending' then raise exception 'Solo se pueden cancelar pedidos que estén Pendientes. Contactanos si necesitás ayuda.'; end if;
 perform set_config('paranormal_labs.order_stock_update','on',true);
 for v_item in select product_id,quantity from public.order_items where order_id=v_order.id and product_id is not null loop
  update public.products set stock_quantity=stock_quantity+v_item.quantity,updated_at=now() where id=v_item.product_id;
  insert into public.inventory_movements(product_id,quantity_delta,reason,order_id) values(v_item.product_id,v_item.quantity,'Cancelación de pedido web',v_order.id);
 end loop;
 update public.orders set status='cancelled',updated_at=now() where id=v_order.id;
 return query select v_order.order_number,v_order.tracking_code,v_order.status;
end $function$;
revoke all on function public.cancel_public_order(bigint,text,text) from public;
grant execute on function public.cancel_public_order(bigint,text,text) to anon,authenticated;
