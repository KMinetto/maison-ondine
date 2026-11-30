-- Lot 6 : journal des e-mails et SMS transactionnels, rappel de la veille.
-- Les SMS ne partent jamais réellement (projet de démonstration) : ils sont journalisés « simulated ».

create table public.messages (
    id uuid primary key default gen_random_uuid(),
    appointment_id uuid references public.appointments (id) on delete set null,
    customer_id uuid references public.customers (id) on delete set null,
    channel text not null check (channel in ('email', 'sms')),
    -- confirmation, moved, reminder, cancellation, contact
    kind text not null,
    recipient text not null,
    subject text not null default '',
    -- Texte brut (SMS en entier, e-mail en version texte)
    body text not null default '',
    -- sent : accepté par Brevo ; simulated : non envoyé (SMS, ou e-mail sans clé Brevo) ; failed : refusé
    status text not null check (status in ('sent', 'simulated', 'failed')),
    provider_id text,
    error text,
    created_at timestamptz not null default now()
);

create index messages_customer_idx on public.messages (customer_id, created_at desc);
create index messages_appointment_idx on public.messages (appointment_id, created_at desc);

alter table public.messages enable row level security;

-- Rappel de la veille : jamais deux fois pour le même rendez-vous
alter table public.appointments add column reminder_sent_at timestamptz;

-- Un rendez-vous déplacé doit pouvoir recevoir un nouveau rappel
create or replace function public.reset_reminder() returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.starts_at is distinct from old.starts_at then
        new.reminder_sent_at := null;
    end if;
    return new;
end;
$$;

create trigger appointments_reset_reminder
    before update of starts_at on public.appointments
    for each row execute function public.reset_reminder();

-- Pas de relance de retouche (pas de gabarit) : le réglage disparaît
alter table public.settings drop column notify_touch_up;
