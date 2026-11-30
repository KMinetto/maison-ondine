-- Réservation et déplacement en une seule transaction.
-- Les règles d'agenda (horaires, pauses, absences, délai minimum) sont vérifiées par le serveur
-- avant l'appel ; la contrainte appointments_no_overlap garantit qu'aucun chevauchement ne passe,
-- même si deux réservations arrivent en même temps (erreur 23P01).

create function public.book_appointment(
    p_token text,
    p_service_id text,
    p_staff_id text,
    p_starts_at timestamptz,
    p_email text,
    p_full_name text,
    p_phone text,
    p_note text,
    p_sms_reminder boolean
) returns public.appointments
language plpgsql
set search_path = ''
as $$
declare
    v_settings public.settings;
    v_service public.services;
    v_customer_id uuid;
    v_active integer;
    v_ends_at timestamptz;
    v_appointment public.appointments;
begin
    select * into v_settings from public.settings where id;

    select * into v_service from public.services
    where id = p_service_id and bookable_online and not archived;
    if not found then
        raise exception 'service_unavailable' using errcode = 'P0001';
    end if;

    if not exists (select 1 from public.service_staff where service_id = p_service_id and staff_id = p_staff_id) then
        raise exception 'staff_not_qualified' using errcode = 'P0001';
    end if;

    -- Client retrouvé par son e-mail ; ses coordonnées existantes ne sont pas écrasées
    -- par un formulaire public (elles se modifient depuis l'espace client, lot 5).
    insert into public.customers (email, full_name, phone, sms_reminders)
    values (lower(trim(p_email)), trim(p_full_name), trim(p_phone), p_sms_reminder)
    on conflict (email) do update set email = excluded.email
    returning id into v_customer_id;

    select count(*) into v_active from public.appointments
    where customer_id = v_customer_id and status in ('pending', 'confirmed') and starts_at > now();
    if v_active >= v_settings.max_active_appointments then
        raise exception 'too_many_active' using errcode = 'P0001';
    end if;

    v_ends_at := p_starts_at + make_interval(mins => v_service.duration_minutes);

    insert into public.appointments (
        token, customer_id, service_id, staff_id, starts_at, ends_at, blocked,
        price, price_from, customer_note, sms_reminder
    ) values (
        p_token, v_customer_id, p_service_id, p_staff_id, p_starts_at, v_ends_at,
        tstzrange(p_starts_at, v_ends_at + make_interval(mins => v_settings.buffer_minutes), '[)'),
        v_service.price, v_service.price_from, trim(coalesce(p_note, '')), p_sms_reminder
    )
    returning * into v_appointment;

    return v_appointment;
end;
$$;

create function public.reschedule_appointment(p_token text, p_starts_at timestamptz)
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

    select * into v_appointment from public.appointments where token = p_token for update;
    if not found then
        raise exception 'not_found' using errcode = 'P0001';
    end if;
    if v_appointment.status not in ('pending', 'confirmed') then
        raise exception 'not_active' using errcode = 'P0001';
    end if;

    v_duration := extract(epoch from (v_appointment.ends_at - v_appointment.starts_at)) / 60;

    update public.appointments set
        starts_at = p_starts_at,
        ends_at = p_starts_at + make_interval(mins => v_duration),
        blocked = tstzrange(p_starts_at, p_starts_at + make_interval(mins => v_duration + v_settings.buffer_minutes), '[)')
    where id = v_appointment.id
    returning * into v_appointment;

    return v_appointment;
end;
$$;

-- Appelables uniquement par le serveur
revoke execute on function public.book_appointment from public, anon, authenticated;
revoke execute on function public.reschedule_appointment from public, anon, authenticated;
grant execute on function public.book_appointment to service_role;
grant execute on function public.reschedule_appointment to service_role;
