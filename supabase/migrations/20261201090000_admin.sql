-- Lot 5b : réservations saisies par le salon (planning admin).
-- Pas de délai minimum ni de limite de rendez-vous actifs : seule la contrainte
-- appointments_no_overlap protège contre les chevauchements.

create function public.admin_book_appointment(
    p_token text,
    p_service_id text,
    p_staff_id text,
    p_starts_at timestamptz,
    p_customer_id uuid,
    p_note text
) returns public.appointments
language plpgsql
set search_path = ''
as $$
declare
    v_settings public.settings;
    v_service public.services;
    v_ends_at timestamptz;
    v_appointment public.appointments;
begin
    select * into v_settings from public.settings where id;

    select * into v_service from public.services where id = p_service_id and not archived;
    if not found then
        raise exception 'service_unavailable' using errcode = 'P0001';
    end if;

    if not exists (select 1 from public.service_staff where service_id = p_service_id and staff_id = p_staff_id) then
        raise exception 'staff_not_qualified' using errcode = 'P0001';
    end if;

    v_ends_at := p_starts_at + make_interval(mins => v_service.duration_minutes);

    insert into public.appointments (
        token, customer_id, service_id, staff_id, starts_at, ends_at, blocked,
        price, price_from, internal_note, source, sms_reminder
    ) values (
        p_token, p_customer_id, p_service_id, p_staff_id, p_starts_at, v_ends_at,
        tstzrange(p_starts_at, v_ends_at + make_interval(mins => v_settings.buffer_minutes), '[)'),
        v_service.price, v_service.price_from, trim(coalesce(p_note, '')), 'salon',
        (select sms_reminders from public.customers where id = p_customer_id)
    )
    returning * into v_appointment;

    return v_appointment;
end;
$$;

-- Déplacement par le salon : autre jour, autre heure, éventuellement autre coiffeur
create function public.admin_move_appointment(p_id uuid, p_starts_at timestamptz, p_staff_id text)
returns public.appointments
language plpgsql
set search_path = ''
as $$
declare
    v_settings public.settings;
    v_appointment public.appointments;
    v_duration integer;
begin
    select * into v_settings from public.settings where id;

    select * into v_appointment from public.appointments where id = p_id for update;
    if not found then
        raise exception 'not_found' using errcode = 'P0001';
    end if;
    if v_appointment.status not in ('pending', 'confirmed') then
        raise exception 'not_active' using errcode = 'P0001';
    end if;
    if not exists (select 1 from public.service_staff where service_id = v_appointment.service_id and staff_id = p_staff_id) then
        raise exception 'staff_not_qualified' using errcode = 'P0001';
    end if;

    v_duration := extract(epoch from (v_appointment.ends_at - v_appointment.starts_at)) / 60;

    update public.appointments set
        staff_id = p_staff_id,
        starts_at = p_starts_at,
        ends_at = p_starts_at + make_interval(mins => v_duration),
        blocked = tstzrange(p_starts_at, p_starts_at + make_interval(mins => v_duration + v_settings.buffer_minutes), '[)')
    where id = p_id
    returning * into v_appointment;

    return v_appointment;
end;
$$;

revoke execute on function public.admin_book_appointment from public, anon, authenticated;
revoke execute on function public.admin_move_appointment from public, anon, authenticated;
grant execute on function public.admin_book_appointment to service_role;
grant execute on function public.admin_move_appointment to service_role;

-- Recherche de clients (nom, e-mail, téléphone)
create index customers_name_idx on public.customers (lower(last_name), lower(first_name));
