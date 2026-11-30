-- Lot 5 : comptes clients, fiche coiffure, préférences, accès de l'équipe

-- ── Clients : prénom et nom séparés ──────────────────────────────
-- Le tunnel n'a qu'un champ « Prénom & nom » : premier mot = prénom, le reste = nom.

alter table public.customers
    add column first_name text not null default '',
    add column last_name text not null default '';

update public.customers set
    first_name = split_part(trim(full_name), ' ', 1),
    last_name = trim(substr(trim(full_name), length(split_part(trim(full_name), ' ', 1)) + 1));

alter table public.customers drop column full_name;
alter table public.customers
    add column full_name text generated always as (trim(first_name || ' ' || last_name)) stored;

-- ── Clients : fiche coiffure (renseignée par l'équipe) et préférences ─

alter table public.customers
    add column usual_staff_id text references public.staff_members (id) on delete set null,
    add column color_formula text not null default '',
    add column hair_type text not null default '',
    add column private_note text not null default '',
    add column preferred_staff_id text references public.staff_members (id) on delete set null,
    add column email_confirmations boolean not null default true,
    add column email_followups boolean not null default true,
    add column newsletter boolean not null default false,
    add column deleted_at timestamptz;

-- ── Accès à l'administration ─────────────────────────────────────
-- owner : tout ; staff : planning et réservations

create table public.staff_accounts (
    user_id uuid primary key references auth.users (id) on delete cascade,
    staff_id text unique references public.staff_members (id) on delete set null,
    role text not null default 'staff' check (role in ('owner', 'staff')),
    created_at timestamptz not null default now()
);

alter table public.staff_accounts enable row level security;

-- ── Réglages : notifications automatiques (envoi au lot 6) ───────

alter table public.settings
    add column notify_confirmation boolean not null default true,
    add column notify_sms_reminder boolean not null default true,
    add column notify_cancellation boolean not null default true,
    add column notify_touch_up boolean not null default true;

-- ── Réservation : nouveau découpage du nom ───────────────────────

create or replace function public.book_appointment(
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
    v_name text := trim(p_full_name);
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
    -- par un formulaire public (elles se modifient depuis l'espace client).
    insert into public.customers (email, first_name, last_name, phone, sms_reminders)
    values (
        lower(trim(p_email)),
        split_part(v_name, ' ', 1),
        trim(substr(v_name, length(split_part(v_name, ' ', 1)) + 1)),
        trim(p_phone),
        p_sms_reminder
    )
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

revoke execute on function public.book_appointment from public, anon, authenticated;
grant execute on function public.book_appointment to service_role;

-- ── Compte ↔ fiche client ────────────────────────────────────────
-- Dès que l'adresse d'un compte est confirmée, il est relié à la fiche portant cette adresse
-- (rendez-vous pris sans compte compris), ou une fiche est créée à partir de l'inscription.
-- Si l'adresse change et qu'une autre fiche la porte déjà, ses rendez-vous sont regroupés.

create function public.link_customer_account() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_email text := lower(new.email);
    v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
    v_current uuid;
    v_other uuid;
begin
    if new.email_confirmed_at is null or new.email is null then
        return new;
    end if;

    select id into v_current from public.customers where user_id = new.id;
    select id into v_other from public.customers where email = v_email and id is distinct from v_current;

    if v_current is null and v_other is not null then
        update public.customers set user_id = new.id, deleted_at = null where id = v_other;
    elsif v_current is null then
        insert into public.customers (user_id, email, first_name, last_name, phone, sms_reminders)
        values (
            new.id,
            v_email,
            trim(coalesce(v_meta ->> 'first_name', '')),
            trim(coalesce(v_meta ->> 'last_name', '')),
            trim(coalesce(v_meta ->> 'phone', '')),
            coalesce((v_meta ->> 'sms_reminders')::boolean, false)
        );
    elsif v_other is not null then
        -- Nouvelle adresse déjà connue : on regroupe l'historique sur la fiche du compte
        update public.appointments set customer_id = v_current where customer_id = v_other;
        update public.gift_cards set customer_id = v_current where customer_id = v_other;
        delete from public.customers where id = v_other;
        update public.customers set email = v_email where id = v_current;
    else
        update public.customers set email = v_email where id = v_current and email <> v_email;
    end if;

    return new;
end;
$$;

revoke execute on function public.link_customer_account from public, anon, authenticated;

create trigger on_auth_user_confirmed
    after insert or update of email, email_confirmed_at on auth.users
    for each row execute function public.link_customer_account();

-- Comptes déjà confirmés avant cette migration
update public.customers c set user_id = u.id
from auth.users u
where c.user_id is null and c.email = lower(u.email) and u.email_confirmed_at is not null;
