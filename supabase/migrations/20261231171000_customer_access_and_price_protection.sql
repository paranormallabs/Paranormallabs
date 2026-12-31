create table if not exists public.customer_applications (
 id uuid primary key default gen_random_uuid(), full_name text not null, email text not null, phone text not null,
 address_line text, city text, department_region text, postal_code text, customer_note text,
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id), linked_user_id uuid references auth.users(id)
);
alter table public.customer_applications enable row level security;
create unique index if not exists customer_applications_pending_email_uidx on public.customer_applications(lower(email)) where status='pending';
grant insert on public.customer_applications to anon, authenticated;
grant select, update on public.customer_applications to authenticated;
drop policy if exists "public submit customer applications" on public.customer_applications;
create policy "public submit customer applications" on public.customer_applications for insert to anon, authenticated
with check (status='pending' and reviewed_at is null and reviewed_by is null and linked_user_id is null);
drop policy if exists "administrators manage customer applications" on public.customer_applications;
create policy "administrators manage customer applications" on public.customer_applications for all to authenticated using (public.is_administrator()) with check (public.is_administrator());

create or replace function public.is_customer_active()
returns boolean language sql stable security definer set search_path=public as $$
 select coalesce((select p.role='customer'::public.staff_role and p.is_active and not p.must_change_password from public.profiles p where p.id=(select auth.uid())),false);
$$;
create or replace function public.can_view_prices()
returns boolean language sql stable security definer set search_path=public as $$
 select coalesce((select p.is_active and not p.must_change_password and p.role in ('administrator'::public.staff_role,'commercial_management'::public.staff_role,'seller'::public.staff_role,'customer'::public.staff_role) from public.profiles p where p.id=(select auth.uid())),false);
$$;
revoke all on function public.is_customer_active() from public, anon;
revoke all on function public.can_view_prices() from public, anon;
grant execute on function public.is_customer_active() to authenticated;
grant execute on function public.can_view_prices() to anon, authenticated;

create or replace function public.is_password_change_required()
returns boolean language sql stable security definer set search_path=public as $$
 select coalesce((select must_change_password from public.profiles where id=(select auth.uid())),false);
$$;
create or replace function public.complete_password_change()
returns void language plpgsql security definer set search_path=public as $$
declare v_created_at timestamptz; v_auth_updated_at timestamptz;
begin
 if auth.uid() is null then raise exception 'Sesión requerida.' using errcode='42501'; end if;
 select temporary_password_created_at into v_created_at from public.profiles where id=auth.uid() and must_change_password=true;
 if v_created_at is null then return; end if;
 select updated_at into v_auth_updated_at from auth.users where id=auth.uid();
 if v_auth_updated_at is null or v_auth_updated_at<=v_created_at then raise exception 'Primero tenés que cambiar la contraseña temporal.' using errcode='42501'; end if;
 update public.profiles set must_change_password=false,temporary_password_created_at=null,updated_at=now() where id=auth.uid();
end;
$$;
revoke all on function public.is_password_change_required() from public, anon;
revoke all on function public.complete_password_change() from public, anon;
grant execute on function public.is_password_change_required() to authenticated;
grant execute on function public.complete_password_change() to authenticated;

drop policy if exists "public can view published products" on public.products;
drop policy if exists "public read published products" on public.products;
drop policy if exists "customers can view products and prices" on public.products;
create policy "customers can view products and prices" on public.products for select to authenticated using (is_published=true and public.can_view_prices());

create or replace view public.products_storefront with (security_barrier=true) as
select p.id,p.department,p.category_id,p.sku,p.slug,p.name,p.short_description,p.description,
 case when public.can_view_prices() then p.price_uyu else null end as price_uyu,
 case when public.can_view_prices() then p.price_usd else null end as price_usd,
 p.stock_quantity,p.is_published,p.is_featured,p.sort_order,p.created_at,p.updated_at,
 p.model,p.brand,p.warranty,p.video_url,p.currency,p.availability_status,p.visible_departments,
 case when public.can_view_prices() then p.discount_active else false end as discount_active,
 case when public.can_view_prices() then p.discount_price_uyu else null end as discount_price_uyu,
 case when public.can_view_prices() then p.discount_price_usd else null end as discount_price_usd,
 p.box_contents,p.public_code,
 case when c.id is null then null else jsonb_build_object('name',c.name) end as categories,
 coalesce((select jsonb_agg(jsonb_build_object('id',pi.id,'storage_path',pi.storage_path,'alt_text',pi.alt_text,'is_primary',pi.is_primary,'sort_order',pi.sort_order) order by pi.is_primary desc,pi.sort_order) from public.product_images pi where pi.product_id=p.id),'[]'::jsonb) as product_images
from public.products p left join public.categories c on c.id=p.category_id where p.is_published=true;
revoke all on public.products from anon;
grant select on public.products_storefront to anon, authenticated;
grant usage on schema public to anon, authenticated;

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
 for v_item in select value from jsonb_array_elements(p_items) loop
  if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then raise exception 'Producto no válido.'; end if;
  v_qty:=(v_item->>'quantity')::integer; if v_qty<1 or v_qty>100 then raise exception 'Cantidad no válida.'; end if;
  select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published=true for update;
  if not found then raise exception 'Uno de los productos ya no está disponible.'; end if;
  if v_product.stock_quantity<v_qty then raise exception 'Stock insuficiente para: %',v_product.name; end if;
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
revoke all on function public.create_public_order(text,text,text,public.currency_code,jsonb,text,text,text,text,text) from public,anon;
grant execute on function public.create_public_order(text,text,text,public.currency_code,jsonb,text,text,text,text,text) to authenticated;
