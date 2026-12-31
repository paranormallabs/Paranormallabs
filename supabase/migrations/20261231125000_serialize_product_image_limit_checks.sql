create or replace function public.enforce_product_image_limit()
returns trigger language plpgsql security invoker set search_path=public as $$
begin
  perform 1 from public.products where id=new.product_id for update;
  if (select count(*) from public.product_images where product_id=new.product_id and id is distinct from new.id)>=4 then
    raise exception 'Cada producto admite un máximo de cuatro imágenes' using errcode='23514';
  end if;
  return new;
end;
$$;