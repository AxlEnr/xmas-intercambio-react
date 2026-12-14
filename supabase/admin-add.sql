-- El admin registra a alguien (por ejemplo, a personas mayores que no usan la app).
-- Pégalo en Supabase → SQL Editor → Run. Se puede volver a ejecutar sin romper nada.
create or replace function public.admin_add_participant(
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

revoke execute on function public.admin_add_participant(text, text, text[], jsonb) from public, anon;
grant execute on function public.admin_add_participant(text, text, text[], jsonb) to authenticated;
