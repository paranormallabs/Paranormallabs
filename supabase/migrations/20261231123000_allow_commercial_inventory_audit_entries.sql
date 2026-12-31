drop policy if exists "commercial management can insert inventory movements" on public.inventory_movements;
create policy "commercial management can insert inventory movements" on public.inventory_movements for insert to authenticated
with check (public.current_staff_role()='commercial_management'::public.staff_role and changed_by=auth.uid());