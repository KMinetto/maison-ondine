-- Supprime les données de démonstration créées par seed-demo.sql.
delete from public.appointments where customer_id in (select id from public.customers where email like '%@demo.maison-ondine.fr');
delete from public.customers where email like '%@demo.maison-ondine.fr';
