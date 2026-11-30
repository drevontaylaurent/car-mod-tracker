create or replace function public.reorder_build_phases(
  p_vehicle_id uuid,
  p_phase_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  phase_count integer;
  max_position integer;
  position_offset integer;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.vehicles as vehicle
    where vehicle.id = p_vehicle_id
      and vehicle.user_id = auth.uid()
  ) then
    raise exception 'Vehicle not found in your garage.';
  end if;

  select count(*), coalesce(max(phase.position), -1)
  into phase_count, max_position
  from public.build_phases as phase
  where phase.vehicle_id = p_vehicle_id
    and phase.user_id = auth.uid();

  if cardinality(p_phase_ids) is distinct from phase_count
    or (
      select count(distinct requested.id)
      from unnest(p_phase_ids) as requested(id)
    ) <> phase_count
    or exists (
      select 1
      from unnest(p_phase_ids) as requested(id)
      where not exists (
        select 1
        from public.build_phases as phase
        where phase.id = requested.id
          and phase.vehicle_id = p_vehicle_id
          and phase.user_id = auth.uid()
      )
    )
  then
    raise exception 'The phase order is no longer current. Refresh and try again.';
  end if;

  if phase_count = 0 then
    return;
  end if;

  position_offset := max_position + phase_count + 1;
  update public.build_phases as phase
  set position = phase.position + position_offset,
      updated_at = now()
  where phase.vehicle_id = p_vehicle_id
    and phase.user_id = auth.uid();

  update public.build_phases as phase
  set position = (requested.ordinality - 1)::integer,
      updated_at = now()
  from unnest(p_phase_ids) with ordinality as requested(id, ordinality)
  where phase.id = requested.id
    and phase.vehicle_id = p_vehicle_id
    and phase.user_id = auth.uid();
end;
$$;

revoke all on function public.reorder_build_phases(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_build_phases(uuid, uuid[]) to authenticated;

notify pgrst, 'reload schema';
