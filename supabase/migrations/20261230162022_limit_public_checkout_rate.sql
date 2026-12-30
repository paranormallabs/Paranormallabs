create index if not exists idx_customers_email_lower on public.customers (lower(email));
create index if not exists idx_orders_created_at on public.orders (created_at desc);

create or replace function public.create_public_order(
  p_full_name text,
  p_email text,
  p_phone text,
  p_currency public.currency_code,
  p_items jsonb,
  p_customer_note text default null,
  p_address_line text default null,
  p_city text default null,
  p_region text default null,
  p_postal_code text default null
)
returns table(order_id uuid, order_number bigint, total numeric)
language plpgsql
security definer
set search_path=public
as $function$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number bigint;
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_price numeric(12,2);
  v_line numeric(12,2);
  v_recent_orders integer;
begin
  if length(trim(coalesce(p_full_name,''))) < 2
     or position('@' in coalesce(p_email,'')) < 2
     or length(trim(coalesce(p_phone,''))) < 5 then
    raise exception 'Datos de contacto incompletos.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'El carrito está vacío o contiene demasiados artículos.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)), 0));
  select count(*) into v_recent_orders
  from public.orders o join public.customers c on c.id=o.customer_id
  where lower(c.email)=lower(trim(p_email)) and o.created_at > now() - interval '10 minutes';
  if v_recent_orders >= 5 then
    raise exception 'Se alcanzó el límite temporal de pedidos. Intentá nuevamente más tarde.';
  end if;
  insert into public.customers(full_name,email,phone,address_line,city,department_region,postal_code)
  values(trim(p_full_name),lower(trim(p_email)),trim(p_phone),p_address_line,p_city,p_region,p_postal_code)
  returning id into v_customer_id;
  insert into public.orders(customer_id,currency,subtotal,shipping_amount,total,customer_note)
  values(v_customer_id,p_currency,0,0,0,p_customer_note)
  returning id, orders.order_number into v_order_id,v_order_number;
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then raise exception 'Producto no válido.'; end if;
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 or v_qty > 100 then raise exception 'Cantidad no válida.'; end if;
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published=true for update;
    if not found then raise exception 'Uno de los productos ya no está disponible.'; end if;
    if v_product.stock_quantity < v_qty then raise exception 'Stock insuficiente para: %',v_product.name; end if;
    v_price := case when p_currency='UYU' then v_product.price_uyu else v_product.price_usd end;
    if v_price is null then raise exception 'El producto % no tiene precio en la moneda elegida.',v_product.name; end if;
    v_line := v_price*v_qty; v_subtotal := v_subtotal+v_line;
    insert into public.order_items(order_id,product_id,product_name_snapshot,sku_snapshot,quantity,unit_price,line_total,department)
    values(v_order_id,v_product.id,v_product.name,v_product.sku,v_qty,v_price,v_line,v_product.department);
    update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product.id;
    insert into public.inventory_movements(product_id,quantity_delta,reason,order_id)
    values(v_product.id,-v_qty,'Pedido web',v_order_id);
  end loop;
  update public.orders set subtotal=v_subtotal,total=v_subtotal,updated_at=now() where id=v_order_id;
  return query select v_order_id,v_order_number,v_subtotal;
end;
$function$;