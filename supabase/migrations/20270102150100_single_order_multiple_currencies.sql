alter table public.order_items add column if not exists currency public.currency_code;
update public.order_items i set currency=o.currency from public.orders o where o.id=i.order_id and i.currency is null;
alter table public.order_items alter column currency set not null;
alter table public.order_items alter column currency set default 'UYU';
alter table public.orders add column if not exists subtotal_uyu numeric(12,2) not null default 0;
alter table public.orders add column if not exists subtotal_usd numeric(12,2) not null default 0;
update public.orders set subtotal_uyu=case when currency='UYU' then subtotal else 0 end,subtotal_usd=case when currency='USD' then subtotal else 0 end where subtotal_uyu=0 and subtotal_usd=0 and subtotal<>0;

create or replace function public.create_public_orders(
 p_full_name text,p_email text,p_phone text,p_items jsonb,
 p_customer_note text default null,p_address_line text default null,p_city text default null,p_region text default null,p_postal_code text default null
)
returns table(order_id uuid,order_number bigint,total numeric,currency public.currency_code,subtotal_uyu numeric,subtotal_usd numeric)
language plpgsql security definer set search_path=public as $function$
declare
 v_customer_id uuid; v_order_id uuid; v_order_number bigint;
 v_subtotal_uyu numeric(12,2):=0; v_subtotal_usd numeric(12,2):=0;
 v_item jsonb; v_product public.products%rowtype; v_qty integer;
 v_price numeric(12,2); v_line numeric(12,2); v_recent_orders integer;
 v_currency_count integer; v_order_currency public.currency_code;
begin
 if auth.uid() is null or not public.can_view_prices() then
   raise exception 'Necesitás una cuenta de cliente aprobada o una cuenta de personal activa para realizar pedidos.' using errcode='42501';
 end if;
 if length(trim(coalesce(p_full_name,'')))<2 or lower(trim(coalesce(p_email,'')))<>lower(coalesce(auth.jwt()->>'email','')) or length(trim(coalesce(p_phone,'')))<5 then
   raise exception 'Revisá el nombre, correo y teléfono ingresados.';
 end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>50 then
   raise exception 'El carrito está vacío o contiene demasiados artículos.';
 end if;
 if exists (select 1 from jsonb_array_elements(p_items) e(value) where coalesce(e.value->>'product_id','') !~* '^[0-9a-f-]{36}$') then
   raise exception 'Hay un producto no válido en el carrito.';
 end if;
 if exists (select 1 from jsonb_array_elements(p_items) e(value) where coalesce(e.value->>'quantity','') !~ '^[0-9]+$') then
   raise exception 'Hay una cantidad no válida en el carrito.';
 end if;
 if exists (select 1 from jsonb_array_elements(p_items) e(value) where (e.value->>'quantity')::integer<1 or (e.value->>'quantity')::integer>100) then
   raise exception 'La cantidad de un producto no es válida.';
 end if;
 if exists (
   select 1 from jsonb_array_elements(p_items) e(value)
   left join public.products p on p.id=(e.value->>'product_id')::uuid
   where p.id is null or p.is_published is not true
 ) then raise exception 'Uno de los productos ya no está disponible.'; end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)),0));
 select count(*) into v_recent_orders from public.orders o join public.customers c on c.id=o.customer_id
 where lower(c.email)=lower(trim(p_email)) and o.created_at>now()-interval '10 minutes';
 if v_recent_orders>=5 then raise exception 'Se alcanzó el límite temporal de pedidos. Intentá nuevamente más tarde.'; end if;
 select count(distinct p.currency) into v_currency_count from jsonb_array_elements(p_items) e(value)
 join public.products p on p.id=(e.value->>'product_id')::uuid;
 if v_currency_count=0 then raise exception 'No se pudieron identificar las monedas de los productos.'; end if;
 if v_currency_count=1 then
   select p.currency into v_order_currency from jsonb_array_elements(p_items) e(value)
   join public.products p on p.id=(e.value->>'product_id')::uuid limit 1;
 else v_order_currency:='MIXED'::public.currency_code; end if;
 insert into public.customers(full_name,email,phone,address_line,city,department_region,postal_code)
 values(trim(p_full_name),lower(trim(p_email)),trim(p_phone),p_address_line,p_city,p_region,p_postal_code)
 returning id into v_customer_id;
 insert into public.orders(customer_id,currency,subtotal,subtotal_uyu,subtotal_usd,shipping_amount,total,customer_note)
 values(v_customer_id,v_order_currency,0,0,0,0,0,p_customer_note)
 returning id,orders.order_number into v_order_id,v_order_number;
 perform set_config('paranormal_labs.order_stock_update','on',true);
 for v_item in select value from jsonb_array_elements(p_items) loop
   v_qty:=(v_item->>'quantity')::integer;
   select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published=true for update;
   if not found then raise exception 'Uno de los productos ya no está disponible.'; end if;
   if v_product.stock_quantity<v_qty then raise exception 'Stock insuficiente para: %',v_product.name; end if;
   v_price:=case when v_product.currency='UYU' then v_product.price_uyu else v_product.price_usd end;
   if v_price is null then raise exception 'El producto % no tiene precio válido en su moneda.',v_product.name; end if;
   if v_product.discount_active then
     if v_product.currency='UYU' then v_price:=coalesce(v_product.discount_price_uyu,v_price);
     else v_price:=coalesce(v_product.discount_price_usd,v_price); end if;
   end if;
   v_line:=v_price*v_qty;
   if v_product.currency='UYU' then v_subtotal_uyu:=v_subtotal_uyu+v_line;
   else v_subtotal_usd:=v_subtotal_usd+v_line; end if;
   insert into public.order_items(order_id,product_id,product_name_snapshot,sku_snapshot,quantity,unit_price,line_total,department,currency)
   values(v_order_id,v_product.id,v_product.name,v_product.sku,v_qty,v_price,v_line,v_product.department,v_product.currency);
   update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product.id;
   insert into public.inventory_movements(product_id,quantity_delta,reason,order_id)
   values(v_product.id,-v_qty,'Pedido web',v_order_id);
 end loop;
 update public.orders set subtotal=v_subtotal_uyu+v_subtotal_usd,subtotal_uyu=v_subtotal_uyu,
   subtotal_usd=v_subtotal_usd,total=v_subtotal_uyu+v_subtotal_usd,updated_at=now() where id=v_order_id;
 return query select v_order_id,v_order_number,v_subtotal_uyu+v_subtotal_usd,v_order_currency,v_subtotal_uyu,v_subtotal_usd;
end;
$function$;
revoke all on function public.create_public_orders(text,text,text,jsonb,text,text,text,text,text) from public,anon;
grant execute on function public.create_public_orders(text,text,text,jsonb,text,text,text,text,text) to authenticated;

drop function if exists public.lookup_public_order(bigint,text,text);
create function public.lookup_public_order(p_order_number bigint,p_email text,p_phone text)
returns table(order_number bigint,tracking_code text,status public.order_status,total numeric,currency public.currency_code,created_at timestamptz,items jsonb,subtotal_uyu numeric,subtotal_usd numeric)
language plpgsql security definer set search_path=pg_catalog,public as $function$
begin
 if p_order_number is null or length(trim(coalesce(p_email,'')))<5 or length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'))<5 then
  raise exception 'Ingresá los tres datos solicitados.';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email))||':'||p_order_number::text,0));
 return query
 select o.order_number,o.tracking_code,o.status,o.total,o.currency,o.created_at,
  coalesce((select jsonb_agg(jsonb_build_object('name',i.product_name_snapshot,'quantity',i.quantity,'line_total',i.line_total,'currency',i.currency) order by i.id) from public.order_items i where i.order_id=o.id),'[]'::jsonb),
  o.subtotal_uyu,o.subtotal_usd
 from public.orders o join public.customers c on c.id=o.customer_id
 where o.order_number=p_order_number and lower(c.email)=lower(trim(p_email))
 and regexp_replace(c.phone,'[^0-9]','','g')=regexp_replace(p_phone,'[^0-9]','','g')
 limit 1;
end $function$;
revoke all on function public.lookup_public_order(bigint,text,text) from public;
grant execute on function public.lookup_public_order(bigint,text,text) to anon,authenticated;
