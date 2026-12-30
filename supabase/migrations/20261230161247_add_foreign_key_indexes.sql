-- Add indexes for foreign keys used by order, catalog and staff lookups.
create index if not exists idx_inventory_movements_changed_by on public.inventory_movements(changed_by);
create index if not exists idx_inventory_movements_order_id on public.inventory_movements(order_id);
create index if not exists idx_inventory_movements_product_id on public.inventory_movements(product_id);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_order_items_product_id on public.order_items(product_id);
create index if not exists idx_orders_customer_id on public.orders(customer_id);
create index if not exists idx_product_images_product_id on public.product_images(product_id);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_created_by on public.products(created_by);
create index if not exists idx_products_updated_by on public.products(updated_by);
create index if not exists idx_site_content_updated_by on public.site_content(updated_by);
create index if not exists idx_user_permissions_permission_code on public.user_permissions(permission_code);
