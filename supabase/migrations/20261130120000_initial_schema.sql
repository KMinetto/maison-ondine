-- Maison Ondine — schéma initial (lot 4)
-- Heures « murales » du salon en type time, instants des rendez-vous en timestamptz.
-- Fuseau de référence : Europe/Paris.

create extension if not exists btree_gist;

-- ── Réglages (une seule ligne) ───────────────────────────────────

create table public.settings (
    id boolean primary key default true check (id),
    buffer_minutes integer not null default 30 check (buffer_minutes between 0 and 120),
    min_notice_minutes integer not null default 120 check (min_notice_minutes >= 0),
    horizon_weeks integer not null default 8 check (horizon_weeks between 1 and 52),
    slot_step_minutes integer not null default 30 check (slot_step_minutes in (15, 30)),
    free_cancellation_hours integer not null default 24 check (free_cancellation_hours >= 0),
    last_start time not null default '18:15',
    max_active_appointments integer not null default 3 check (max_active_appointments >= 1),
    updated_at timestamptz not null default now()
);

-- Horaires d'ouverture du salon (jour absent = fermé). 0 = dimanche … 6 = samedi
create table public.opening_hours (
    weekday smallint primary key check (weekday between 0 and 6),
    opens_at time not null,
    closes_at time not null,
    check (opens_at < closes_at)
);

-- Fermetures exceptionnelles (jours fériés, fermeture annuelle)
create table public.closures (
    id uuid primary key default gen_random_uuid(),
    starts_on date not null,
    ends_on date not null,
    reason text not null default '',
    check (starts_on <= ends_on)
);

-- ── Équipe ───────────────────────────────────────────────────────

create table public.staff_members (
    id text primary key,
    name text not null,
    full_name text,
    role text not null default '',
    specialties text not null default '',
    color text not null default '#1D5B63',
    image text,
    bookable boolean not null default false,
    shown_on_team_page boolean not null default true,
    position integer not null default 0,
    created_at timestamptz not null default now()
);

-- Horaires hebdomadaires : une ligne par membre et par jour travaillé
create table public.staff_schedules (
    staff_id text not null references public.staff_members (id) on delete cascade,
    weekday smallint not null check (weekday between 0 and 6),
    starts_at time not null,
    ends_at time not null,
    break_starts_at time,
    break_ends_at time,
    primary key (staff_id, weekday),
    check (starts_at < ends_at),
    check ((break_starts_at is null) = (break_ends_at is null)),
    check (break_starts_at is null or (starts_at <= break_starts_at and break_starts_at < break_ends_at and break_ends_at <= ends_at))
);

-- Absences et congés (dates incluses)
create table public.staff_absences (
    id uuid primary key default gen_random_uuid(),
    staff_id text not null references public.staff_members (id) on delete cascade,
    starts_on date not null,
    ends_on date not null,
    reason text not null default '',
    check (starts_on <= ends_on)
);

create index staff_absences_staff_idx on public.staff_absences (staff_id, starts_on, ends_on);

-- ── Prestations ──────────────────────────────────────────────────

create table public.service_categories (
    id text primary key,
    title text not null,
    note text not null default '',
    image text,
    position integer not null default 0
);

create table public.services (
    id text primary key,
    category_id text not null references public.service_categories (id),
    name text not null,
    detail text not null default '',
    duration_minutes integer not null check (duration_minutes between 5 and 600),
    -- Prix en euros ; null = offert
    price numeric(8, 2) check (price is null or price >= 0),
    price_from boolean not null default false,
    bookable_online boolean not null default true,
    archived boolean not null default false,
    position integer not null default 0,
    created_at timestamptz not null default now()
);

create index services_category_idx on public.services (category_id, position);

-- Coiffeurs habilités pour chaque prestation (position = ordre d'affichage)
create table public.service_staff (
    service_id text not null references public.services (id) on delete cascade,
    staff_id text not null references public.staff_members (id) on delete cascade,
    position integer not null default 0,
    primary key (service_id, staff_id)
);

-- ── Clients et rendez-vous ───────────────────────────────────────

create table public.customers (
    id uuid primary key default gen_random_uuid(),
    -- Relié au compte Supabase Auth au lot 5
    user_id uuid unique references auth.users (id) on delete set null,
    email text not null unique check (email = lower(email)),
    full_name text not null,
    phone text not null default '',
    sms_reminders boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create type public.appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
create type public.appointment_source as enum ('online', 'salon');

create table public.appointments (
    id uuid primary key default gen_random_uuid(),
    -- Jeton du lien « Gérer mon rendez-vous »
    token text not null unique,
    customer_id uuid not null references public.customers (id),
    service_id text not null references public.services (id),
    staff_id text not null references public.staff_members (id),
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    -- Plage bloquée pour le coiffeur : durée + battement, figée à la réservation
    blocked tstzrange not null,
    -- Fin de la plage bloquée, lisible sans analyser le tstzrange côté serveur
    blocked_until timestamptz generated always as (upper(blocked)) stored,
    status public.appointment_status not null default 'confirmed',
    source public.appointment_source not null default 'online',
    -- Prix au moment de la réservation
    price numeric(8, 2),
    price_from boolean not null default false,
    customer_note text not null default '',
    internal_note text not null default '',
    sms_reminder boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    cancelled_at timestamptz,
    check (starts_at < ends_at),
    check (lower(blocked) = starts_at and upper(blocked) >= ends_at),
    -- Double réservation impossible : deux rendez-vous actifs d'un même coiffeur ne se chevauchent jamais
    constraint appointments_no_overlap exclude using gist (staff_id with =, blocked with &&)
        where (status in ('pending', 'confirmed'))
);

create index appointments_staff_time_idx on public.appointments (staff_id, starts_at);
create index appointments_customer_idx on public.appointments (customer_id, starts_at);

-- ── Cartes cadeaux (schéma seul : paiement à venir) ──────────────

create table public.gift_cards (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    amount numeric(8, 2) not null check (amount > 0),
    balance numeric(8, 2) not null check (balance >= 0),
    service_id text references public.services (id),
    recipient_name text not null default '',
    recipient_email text,
    sender_name text not null default '',
    message text not null default '',
    delivery text not null default 'email' check (delivery in ('email', 'print', 'salon')),
    send_on date,
    expires_on date not null,
    customer_id uuid references public.customers (id),
    created_at timestamptz not null default now(),
    check (balance <= amount)
);

-- ── Horodatage ───────────────────────────────────────────────────

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();
create trigger customers_touch before update on public.customers for each row execute function public.touch_updated_at();
create trigger appointments_touch before update on public.appointments for each row execute function public.touch_updated_at();

-- ── Sécurité par ligne ───────────────────────────────────────────
-- RLS partout. Le catalogue est lisible publiquement ; clients, rendez-vous,
-- cartes cadeaux et réglages ne sont accessibles que par le serveur (clé secrète).
-- Les accès des clients connectés et de l'équipe arrivent au lot 5.

alter table public.settings enable row level security;
alter table public.opening_hours enable row level security;
alter table public.closures enable row level security;
alter table public.staff_members enable row level security;
alter table public.staff_schedules enable row level security;
alter table public.staff_absences enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_staff enable row level security;
alter table public.customers enable row level security;
alter table public.appointments enable row level security;
alter table public.gift_cards enable row level security;

create policy "Catalogue lisible" on public.service_categories for select to anon, authenticated using (true);
create policy "Prestations publiées lisibles" on public.services for select to anon, authenticated using (not archived);
create policy "Habilitations lisibles" on public.service_staff for select to anon, authenticated using (true);
create policy "Équipe lisible" on public.staff_members for select to anon, authenticated using (bookable or shown_on_team_page);
create policy "Horaires du salon lisibles" on public.opening_hours for select to anon, authenticated using (true);
create policy "Fermetures lisibles" on public.closures for select to anon, authenticated using (true);
