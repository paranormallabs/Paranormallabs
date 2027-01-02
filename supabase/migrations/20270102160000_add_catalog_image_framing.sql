alter table public.products
  add column if not exists catalog_image_x integer not null default 50
  check (catalog_image_x between 0 and 100);

alter table public.products
  add column if not exists catalog_image_y integer not null default 50
  check (catalog_image_y between 0 and 100);

alter table public.products
  add column if not exists catalog_image_zoom numeric(4,2) not null default 1.00
  check (catalog_image_zoom between 1.00 and 3.00);

create or replace view public.products_storefront as
 select p.id, p.department, p.category_id, p.sku, p.slug, p.name,
        p.short_description, p.description, p.stock_quantity, p.is_published,
        p.is_featured, p.sort_order, p.created_at, p.updated_at, p.model,
        p.brand, p.warranty, p.video_url, p.currency, p.availability_status,
        p.visible_departments, p.box_contents, p.public_code,
        case when c.id is null then null::jsonb
             else jsonb_build_object('name', c.name) end as categories,
        coalesce(
          (select jsonb_agg(
             jsonb_build_object('id', pi.id, 'storage_path', pi.storage_path,
                                'alt_text', pi.alt_text, 'is_primary', pi.is_primary,
                                'sort_order', pi.sort_order)
             order by pi.is_primary desc, pi.sort_order)
           from public.product_images pi where pi.product_id = p.id),
          '[]'::jsonb
        ) as product_images,
        p.catalog_image_x, p.catalog_image_y, p.catalog_image_zoom
 from public.products p
 left join public.categories c on c.id = p.category_id
 where p.is_published = true;
