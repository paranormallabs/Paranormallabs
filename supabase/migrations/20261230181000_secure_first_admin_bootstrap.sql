-- One-time bootstrap RPC. The Edge Function validates the private bootstrap secret.
create or replace function public.bootstrap_first_admin(p_user_id uuid, p_full_name text)
returns void language plpgsql security definer set search_path=public as $$
begin
  perform pg_advisory_xact_lock(hashtext('paranormal-labs-first-admin'));
  if (select count(*) from public.profiles) <> 1 then
    raise exception 'El alta inicial ya no está disponible' using errcode='42501';
  end if;
  if exists(select 1 from public.profiles where role='administrator'::public.staff_role) then
    raise exception 'Ya existe un administrador' using errcode='42501';
  end if;
  update public.profiles set role='administrator'::public.staff_role,full_name=trim(p_full_name),is_active=true,updated_at=now()
   where id=p_user_id and role='seller'::public.staff_role;
  if not found then raise exception 'No se pudo asignar el primer administrador' using errcode='42501'; end if;
end; $$;
revoke all on function public.bootstrap_first_admin(uuid,text) from public,anon,authenticated;
grant execute on function public.bootstrap_first_admin(uuid,text) to service_role;
