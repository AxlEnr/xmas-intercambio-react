-- Parche: Supabase exige WHERE en todo DELETE. Pégalo en SQL Editor → Run (solo reemplaza dos funciones).
create or replace function public.admin_start() returns json
language plpgsql security definer set search_path = public as $$
declare ids uuid[]; n int; i int; r int;
begin
  perform assert_admin();
  if (select status from exchange where id = 1) <> 'open' then raise exception 'El intercambio ya está en curso.'; end if;
  ids := array(select id from participants order by random());
  n := coalesce(array_length(ids, 1), 0);
  if n < 2 then raise exception 'Se necesitan al menos 2 participantes.'; end if;
  delete from assignments where true;
  for i in 1..n loop
    insert into assignments (giver, receiver) values (ids[i], ids[i % n + 1]);
  end loop;
  update exchange set status = 'started', round_id = round_id + 1, started_at = now()
    where id = 1 returning round_id into r;
  return json_build_object('ok', true, 'roundId', r);
end $$;

create or replace function public.admin_reset(p_clear boolean default false) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform assert_admin();
  delete from assignments where true;
  if p_clear then delete from participants where true; end if;
  update exchange set status = 'open', started_at = null where id = 1;
  return json_build_object('ok', true);
end $$;

-- Al recrearlas se conservan los permisos, pero por si acaso:
grant execute on function public.admin_start(), public.admin_reset(boolean) to authenticated;
