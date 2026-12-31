drop policy if exists "only administrators delete products" on public.products;
create policy "authorized staff delete products" on public.products for delete to authenticated
using (public.current_staff_role() in ('administrator','commercial_management'));