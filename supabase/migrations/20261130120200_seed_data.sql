-- Données de départ, reprises de app/data/*.ts et des maquettes Admin-*

insert into public.settings (id) values (true);

-- Mardi → samedi, 9 h – 19 h (Admin-reglages)
insert into public.opening_hours (weekday, opens_at, closes_at) values
    (2, '09:00', '19:00'), (3, '09:00', '19:00'), (4, '09:00', '19:00'), (5, '09:00', '19:00'), (6, '09:00', '19:00');

insert into public.closures (starts_on, ends_on, reason) values
    ('2026-11-01', '2026-11-01', 'Jour férié'),
    ('2026-12-24', '2026-12-31', 'Fermeture annuelle');

insert into public.staff_members (id, name, full_name, role, specialties, color, image, bookable, position) values
    ('lea', 'Léa', 'Léa Vanneau', 'Fondatrice · coloriste', 'Balayage main levée, patines sur mesure, retouches racines.', '#1D5B63', '/images/equipe/lea.webp', true, 1),
    ('nour', 'Nour', null, 'Coiffeuse', 'Coupe Ondine, rituels de soin, soin reconstructeur.', '#7A5C3E', '/images/equipe/nour.webp', true, 2),
    ('basile', 'Basile', null, 'Coiffeur', 'Coupe Signature, chignons d''occasion, essais mariage.', '#6B4E5E', '/images/equipe/basile.webp', true, 3),
    ('ines', 'Inès', null, 'Coloriste', 'Couleurs végétales, henné, indigo, patine et gloss.', '#5A5148', '/images/equipe/ines.webp', true, 4),
    ('anouk', 'Anouk', null, 'Accueil & soins', 'Accueil, shampooing rituel, bain de vapeur.', '#3F5A3A', '/images/equipe/anouk.webp', false, 5),
    ('malo', 'Malo', null, 'Assistant coloriste', 'Préparation des couleurs, patines, shampooing.', '#8C7A5E', '/images/equipe/malo.webp', false, 6);

insert into public.staff_schedules (staff_id, weekday, starts_at, ends_at, break_starts_at, break_ends_at)
select s.staff_id, d, s.starts_at::time, s.ends_at::time, s.break_starts_at::time, s.break_ends_at::time
from (values
    ('lea', array[2, 3, 4, 5, 6], '09:00', '19:00', '13:00', '14:00'),
    ('nour', array[2, 3, 4, 5, 6], '10:00', '18:00', '13:00', '14:00'),
    ('basile', array[2, 3, 4, 5, 6], '12:00', '19:00', '15:00', '15:30'),
    ('ines', array[3, 4, 5, 6], '09:00', '17:00', '13:00', '14:00'),
    ('anouk', array[2, 3, 4, 5, 6], '09:00', '17:00', '13:00', '14:00'),
    ('malo', array[2, 3, 4, 5, 6], '10:00', '18:00', '13:00', '14:00')
) as s (staff_id, days, starts_at, ends_at, break_starts_at, break_ends_at)
cross join unnest(s.days) as d;

insert into public.service_categories (id, title, note, image, position) values
    ('coupe', 'Coupe & coiffage', 'diagnostic et shampooing rituel inclus', '/images/cards/coupe.webp', 1),
    ('couleur', 'Couleur & balayage', 'tarifs selon la longueur, devis confirmé en salon', '/images/cards/balayage.webp', 2),
    ('soins', 'Soins & occasions', 'sur rendez-vous, essai possible en amont', '/images/cards/soin.webp', 3);

insert into public.services (id, category_id, name, detail, duration_minutes, price, price_from, position) values
    ('coupe-ondine', 'coupe', 'Coupe Ondine', 'Femme — diagnostic, coupe aux ciseaux, coiffage', 75, 75, false, 1),
    ('coupe-signature', 'coupe', 'Coupe Signature', 'Homme — ciseaux, contours à la tondeuse', 45, 45, false, 2),
    ('coiffage-brushing', 'coupe', 'Coiffage & Brushing', 'Mise en forme, boucles ou lisse', 40, 38, false, 3),
    ('frange', 'coupe', 'Frange', 'Retouche entre deux rendez-vous', 15, 15, false, 4),
    ('balayage-lumiere', 'couleur', 'Balayage Lumière', 'Main levée, patine sur mesure', 180, 180, true, 1),
    ('couleur-vegetale', 'couleur', 'Couleur Végétale', 'Henné, indigo, plantes tinctoriales', 120, 110, true, 2),
    ('retouche-racines', 'couleur', 'Retouche racines', 'Couleur d''entretien, patine incluse', 90, 70, false, 3),
    ('patine-gloss', 'couleur', 'Patine & Gloss', 'Ravive le reflet et referme la fibre', 45, 55, false, 4),
    ('rituel-ondine', 'soins', 'Rituel Ondine', 'Vapeur, masque botanique, massage crânien', 60, 65, false, 1),
    ('soin-reconstructeur', 'soins', 'Soin reconstructeur', 'Fibre abîmée ou décolorée', 45, 48, false, 2),
    ('chignon-occasion', 'soins', 'Chignon d''occasion', 'Mariage, cérémonie — essai à 60 €', 60, 95, false, 3),
    ('diagnostic-cuir-chevelu', 'soins', 'Diagnostic du cuir chevelu', 'Sans engagement, en salon', 20, null, false, 4);

insert into public.service_staff (service_id, staff_id, position) values
    ('coupe-ondine', 'lea', 1), ('coupe-ondine', 'nour', 2), ('coupe-ondine', 'basile', 3),
    ('coupe-signature', 'basile', 1), ('coupe-signature', 'nour', 2),
    ('coiffage-brushing', 'nour', 1), ('coiffage-brushing', 'basile', 2), ('coiffage-brushing', 'lea', 3),
    ('frange', 'lea', 1), ('frange', 'nour', 2), ('frange', 'basile', 3),
    ('balayage-lumiere', 'lea', 1), ('balayage-lumiere', 'ines', 2),
    ('couleur-vegetale', 'ines', 1), ('couleur-vegetale', 'lea', 2),
    ('retouche-racines', 'lea', 1), ('retouche-racines', 'ines', 2),
    ('patine-gloss', 'ines', 1), ('patine-gloss', 'lea', 2), ('patine-gloss', 'nour', 3),
    ('rituel-ondine', 'nour', 1), ('rituel-ondine', 'ines', 2),
    ('soin-reconstructeur', 'nour', 1),
    ('chignon-occasion', 'basile', 1),
    ('diagnostic-cuir-chevelu', 'lea', 1), ('diagnostic-cuir-chevelu', 'nour', 2), ('diagnostic-cuir-chevelu', 'basile', 3), ('diagnostic-cuir-chevelu', 'ines', 4);
