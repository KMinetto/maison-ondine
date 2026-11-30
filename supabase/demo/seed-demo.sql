-- Données de démonstration (hors migrations) : 30 clients fictifs et leurs rendez-vous,
-- de 10 semaines avant à 3 semaines après aujourd'hui, en respectant horaires, pauses,
-- absences, fermetures et battement. À lancer dans le SQL Editor de Supabase.
-- Toutes les adresses se terminent par « @demo.maison-ondine.fr » : voir seed-demo-clean.sql.

do $$
declare
    v_buffer integer;
    v_day date;
    v_staff record;
    v_cursor integer;
    v_end integer;
    v_service record;
    v_customer uuid;
    v_start timestamptz;
    v_status public.appointment_status;
    v_customers uuid[];
    v_names text[] := array[
        'Hélène Barrault', 'Marc Sylvain', 'Théo Grandin', 'Awa Diallo', 'Juliette Pons', 'Sofia Merchant',
        'Camille Réault', 'Yann Ferrer', 'Inès Mahé', 'Léonard Kim', 'Clara Vasseur', 'Nadia Roux',
        'Paul Rimbert', 'Elsa Neveu', 'Diane Aubry', 'Manon Ostier', 'Rita Chaumel', 'Sami Belkacem',
        'Anne-Lise Ferry', 'Jeanne Morel', 'Lucas Perrin', 'Agathe Lenoir', 'Hugo Marchand', 'Zoé Garnier',
        'Iris Fontaine', 'Mathis Roy', 'Louise Caron', 'Noé Lambert', 'Adèle Picard', 'Victor Chevalier'
    ];
    v_name text;
begin
    perform setseed(0.42);
    select buffer_minutes into v_buffer from public.settings where id;

    -- Clients
    foreach v_name in array v_names loop
        insert into public.customers (email, first_name, last_name, phone, sms_reminders, created_at)
        values (
            lower(translate(replace(v_name, ' ', '.'), 'éèêëàâîïôöûüçÉ', 'eeeeaaiioouucE')) || '@demo.maison-ondine.fr',
            split_part(v_name, ' ', 1),
            substr(v_name, length(split_part(v_name, ' ', 1)) + 2),
            '06 ' || lpad((floor(random() * 90) + 10)::text, 2, '0') || ' ' || lpad((floor(random() * 90) + 10)::text, 2, '0')
                || ' ' || lpad((floor(random() * 90) + 10)::text, 2, '0') || ' ' || lpad((floor(random() * 90) + 10)::text, 2, '0'),
            random() < .6,
            now() - make_interval(days => (floor(random() * 700) + 20)::int)
        )
        on conflict (email) do nothing;
    end loop;
    select array_agg(id) into v_customers from public.customers where email like '%@demo.maison-ondine.fr';

    -- Rendez-vous, jour par jour et coiffeur par coiffeur
    for v_day in select generate_series(current_date - 70, current_date + 21, interval '1 day')::date loop
        continue when not exists (select 1 from public.opening_hours where weekday = extract(dow from v_day));
        continue when exists (select 1 from public.closures where v_day between starts_on and ends_on);

        for v_staff in
            select s.staff_id, extract(epoch from s.starts_at) / 60 as start_min, extract(epoch from s.ends_at) / 60 as end_min,
                   extract(epoch from s.break_starts_at) / 60 as break_start, extract(epoch from s.break_ends_at) / 60 as break_end
            from public.staff_schedules s
            join public.staff_members m on m.id = s.staff_id and m.bookable
            where s.weekday = extract(dow from v_day)
              and not exists (select 1 from public.staff_absences a where a.staff_id = s.staff_id and v_day between a.starts_on and a.ends_on)
        loop
            v_cursor := v_staff.start_min + (floor(random() * 3) * 30)::int;
            loop
                select sv.id, sv.duration_minutes, sv.price, sv.price_from into v_service
                from public.services sv
                join public.service_staff ss on ss.service_id = sv.id and ss.staff_id = v_staff.staff_id
                where not sv.archived and sv.bookable_online
                order by random() limit 1;
                exit when v_service.id is null;

                v_end := v_cursor + v_service.duration_minutes;
                -- Pause : on reprend après
                if v_staff.break_start is not null and v_cursor < v_staff.break_end and v_end > v_staff.break_start then
                    v_cursor := v_staff.break_end;
                    continue;
                end if;
                exit when v_end > v_staff.end_min;

                -- Environ 75 % des créneaux occupés
                if random() < .75 then
                    v_start := (v_day::timestamp + make_interval(mins => v_cursor)) at time zone 'Europe/Paris';
                    v_customer := v_customers[1 + floor(random() * array_length(v_customers, 1))::int];
                    if v_start < now() then
                        v_status := case when random() < .05 then 'no_show' when random() < .06 then 'cancelled' else 'completed' end;
                    else
                        v_status := case when random() < .06 then 'cancelled' when random() < .08 then 'pending' else 'confirmed' end;
                    end if;

                    begin
                        insert into public.appointments (
                            token, customer_id, service_id, staff_id, starts_at, ends_at, blocked, status, source,
                            price, price_from, created_at, cancelled_at
                        ) values (
                            substr(md5(random()::text), 1, 16), v_customer, v_service.id, v_staff.staff_id,
                            v_start, v_start + make_interval(mins => v_service.duration_minutes),
                            tstzrange(v_start, v_start + make_interval(mins => v_service.duration_minutes + v_buffer), '[)'),
                            v_status, case when random() < .7 then 'online' else 'salon' end::public.appointment_source,
                            v_service.price, v_service.price_from,
                            v_start - make_interval(days => (floor(random() * 20) + 1)::int),
                            case when v_status = 'cancelled' then v_start - make_interval(hours => (floor(random() * 72) + 2)::int) end
                        );
                    exception when exclusion_violation then
                        null; -- créneau déjà pris par un vrai rendez-vous : on passe
                    end;
                end if;

                v_cursor := v_end + v_buffer + (floor(random() * 2) * 30)::int;
            end loop;
        end loop;
    end loop;

    -- Fiches coiffure de quelques habitués
    update public.customers c set
        usual_staff_id = (select staff_id from public.appointments a where a.customer_id = c.id group by staff_id order by count(*) desc limit 1),
        color_formula = (array['7.3 + patine', '6.0 henné', 'Balayage 9.1', ''])[1 + floor(random() * 4)::int],
        hair_type = (array['Fin, ondulé', 'Épais, raide', 'Bouclé, sec', 'Mi-long, fin'])[1 + floor(random() * 4)::int]
    where c.email like '%@demo.maison-ondine.fr';
end;
$$;
