-- Intercambio navideño 2026 · esquema de Supabase
-- Pégalo completo en Supabase → SQL Editor → Run. Se puede volver a ejecutar sin romper nada.
--
-- Seguridad: las tablas NO tienen políticas, así que nadie las lee directo con la anon key.
-- Todo pasa por funciones (RPC): las públicas no revelan los gustos de nadie, y las de admin
-- exigen un usuario de Supabase Auth que esté en la tabla `admins`.

create extension if not exists pgcrypto;

-- ───────── Tablas ─────────
create table if not exists public.participants (
  id           uuid primary key default gen_random_uuid(),
  token        uuid not null default gen_random_uuid(),   -- secreto del dispositivo que se registró
  name         text not null check (char_length(name) between 1 and 20),
  character_id text not null,
  colors       text[] not null check (cardinality(colors) between 1 and 8),
  tastes       jsonb  not null default '[]',               -- [{kind:'text',text} | {kind:'photo',photos:[url]}]
  created_at   timestamptz not null default now()
);

create table if not exists public.exchange (                -- una sola fila (id = 1)
  id         int primary key default 1 check (id = 1),
  status     text not null default 'open' check (status in ('open','started')),
  round_id   int  not null default 0,
  started_at timestamptz
);
insert into public.exchange (id) values (1) on conflict do nothing;

create table if not exists public.assignments (
  giver    uuid primary key references public.participants(id) on delete cascade,
  receiver uuid not null    references public.participants(id) on delete cascade
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.participants enable row level security;
alter table public.exchange     enable row level security;
alter table public.assignments  enable row level security;
alter table public.admins       enable row level security;
revoke all on public.participants, public.exchange, public.assignments, public.admins from anon, authenticated;

-- ───────── Funciones públicas ─────────
create or replace function public.get_state() returns json
language sql security definer set search_path = public as $$
  select json_build_object(
    'status', e.status, 'roundId', e.round_id, 'startedAt', e.started_at,
    'participants', coalesce((
      select json_agg(json_build_object('id', p.id, 'name', p.name, 'characterId', p.character_id,
                                        'createdAt', p.created_at) order by p.created_at)
      from participants p), '[]'::json))
  from exchange e where e.id = 1;
$$;

create or replace function public.register_participant(
  p_name text, p_character text, p_colors text[], p_tastes jsonb
) returns json
language plpgsql security definer set search_path = public as $$
declare v participants;
begin
  if (select status from exchange where id = 1) <> 'open' then
    raise exception 'El intercambio ya comenzó. Ya no se puede registrar más gente.' using errcode = 'P0001';
  end if;
  if char_length(btrim(p_name)) not between 1 and 20 then raise exception 'Nombre inválido.'; end if;
  if cardinality(p_colors) not between 1 and 8 then raise exception 'Agrega al menos un color.'; end if;
  if jsonb_typeof(p_tastes) <> 'array' or jsonb_array_length(p_tastes) not between 1 and 8 then
    raise exception 'Agrega al menos un gusto.';
  end if;
  insert into participants (name, character_id, colors, tastes)
  values (btrim(p_name), p_character, p_colors, p_tastes) returning * into v;
  return json_build_object('id', v.id, 'token', v.token, 'name', v.name,
                           'characterId', v.character_id, 'createdAt', v.created_at);
end $$;

-- A quién le toca a `p_id`. Solo responde con el token correcto y con el intercambio en curso.
create or replace function public.get_result(p_id uuid, p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare me participants; target participants; ex exchange;
begin
  select * into ex from exchange where id = 1;
  if ex.status <> 'started' then raise exception 'El intercambio todavía no comienza.'; end if;
  select * into me from participants where id = p_id and token = p_token;
  if not found then raise exception 'No encontramos tu registro.'; end if;
  select t.* into target from assignments a join participants t on t.id = a.receiver where a.giver = me.id;
  if not found then raise exception 'Aún no tienes pareja asignada.'; end if;
  return json_build_object(
    'roundId', ex.round_id,
    'me', json_build_object('id', me.id, 'name', me.name, 'characterId', me.character_id, 'createdAt', me.created_at),
    'target', json_build_object('id', target.id, 'name', target.name, 'characterId', target.character_id,
      'createdAt', target.created_at, 'colors', target.colors, 'tastes', target.tastes));
end $$;

-- ───────── Funciones de administrador ─────────
create or replace function public.assert_admin() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from admins where user_id = auth.uid()) then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
end $$;

create or replace function public.admin_overview() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform assert_admin();
  return (select json_build_object(
    'status', e.status, 'roundId', e.round_id, 'startedAt', e.started_at,
    'participants', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name,
        'characterId', p.character_id, 'createdAt', p.created_at, 'colors', p.colors, 'tastes', p.tastes)
        order by p.created_at) from participants p), '[]'::json),
    'assignments', coalesce((select json_object_agg(a.giver, a.receiver) from assignments a), '{}'::json))
  from exchange e where e.id = 1);
end $$;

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
  for i in 1..n loop   -- un solo ciclo: nadie se toca a sí mismo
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

create or replace function public.admin_remove(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform assert_admin();
  if (select status from exchange where id = 1) <> 'open' then
    raise exception 'No se puede quitar gente con el intercambio en curso. Reinicia primero.';
  end if;
  delete from participants where id = p_id;
  return json_build_object('ok', true);
end $$;

  p_name text, p_character text, p_colors text[], p_tastes jsonb
) returns json
language plpgsql security definer set search_path = public as $$
declare v participants;
begin
  perform assert_admin();
  if (select status from exchange where id = 1) <> 'open' then
    raise exception 'El intercambio ya comenzó. Reinicia primero para agregar gente.' using errcode = 'P0001';
  end if;
  if char_length(btrim(p_name)) not between 1 and 20 then raise exception 'Nombre inválido.' using errcode = 'P0001'; end if;
  if cardinality(p_colors) not between 1 and 8 then raise exception 'Agrega al menos un color.' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_tastes) <> 'array' or jsonb_array_length(p_tastes) not between 1 and 8 then
    raise exception 'Agrega al menos un gusto.' using errcode = 'P0001';
  end if;
  insert into participants (name, character_id, colors, tastes)
  values (btrim(p_name), p_character, p_colors, p_tastes) returning * into v;
  return json_build_object('ok', true, 'id', v.id);
end $$;


-- ───────── Permisos de ejecución ─────────
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_state(), public.get_result(uuid, uuid),
  public.register_participant(text, text, text[], jsonb) to anon, authenticated;
grant execute on function public.admin_overview(), public.admin_start(),
  public.admin_reset(boolean), public.admin_remove(uuid),
  public.admin_add_participant(text, text, text[], jsonb) to authenticated;
-- (assert_admin queda sin permiso: solo la llaman las funciones de arriba)

-- ───────── Bucket de fotos ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tastes', 'tastes', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Cualquiera puede SUBIR (no listar ni borrar). Las fotos se leen por su URL pública.
drop policy if exists "subir fotos de gustos" on storage.objects;
create policy "subir fotos de gustos" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'tastes');
