# Feuille de route — Maison Ondine

Chaque lot = une branche Git, une session Claude Code, un déploiement de préversion. Colle le prompt du lot tel quel.

---

## Lot 0 — Mise en place (une fois)

1. Dépose le contenu de ce kit à la racine du projet (`CLAUDE.md`, `design/`, `docs/`).
2. `git init` si besoin, puis crée un dépôt privé sur GitHub et pousse.
3. Dans le dossier : `claude`

> Lis CLAUDE.md et parcours design/. Fais l'état des lieux du projet Nuxt existant (pages, composants, tokens.css, GSAP) et compare-le aux maquettes. Propose-moi : l'arborescence cible des composants, la liste des écarts, et les corrections à faire sur tokens.css. Ne code rien.

---

## Lot 1 — Fondations

> Lot 1, branche `lot-1-fondations`. Mets à jour tokens.css selon CLAUDE.md, crée les composants ui/ de la section 01 de Accueil-et-systeme.dc.html (BaseButton en 3 variantes, TextLink, FormField, SelectField, CheckField, SwitchField, SlotButton, StatusBadge, ServiceCard), puis le layout public (AppHeader avec menu mobile de Mobile-1.dc.html, AppFooter avec la ligne légale de Salon.dc.html). Crée une page /styleguide qui affiche tous les composants. Plan d'abord.

**Puis** : connecte le dépôt GitHub à Vercel (import du projet, préréglage Nuxt détecté automatiquement). Chaque push donnera une URL de préversion.

---

## Lot 2 — Site vitrine

> Lot 2, branche `lot-2-vitrine`. Intègre l'accueil (section 02, découpé en composants de section, avec app.vue + ScrollSmoother comme décidé), puis /prestations (section 03), /salon, /equipe, /contact (formulaire non branché, états erreur/succès), /cartes-cadeaux (sans paiement), /mentions-legales, la 404 et le bandeau cookies. Données dans data/*.ts. Animations GSAP en dernier, page par page. Plan d'abord.

**Puis** : fusion dans `main` → le site vitrine est en ligne. Ajoute ton nom de domaine dans Vercel si tu en as un.

---

## Lot 3 — Tunnel de réservation (maquette fonctionnelle)

> Lot 3, branche `lot-3-tunnel`. Intègre le tunnel 3 étapes (section 04 + Mobile-1/Mobile-2), la confirmation, la page « Gérer mon rendez-vous » et l'état « créneau déjà pris » (Erreurs.dc.html), avec des données simulées dans un composable useBooking() conçu pour être branché plus tard sur une API. Plan d'abord.

---

## Lot 4 — Backend Supabase

> Lot 4, branche `lot-4-backend`. Propose le schéma Postgres (clients, membres, horaires, absences, prestations, prestations_membres, rendez-vous, cartes_cadeaux, réglages) avec politiques RLS, puis le calcul des créneaux disponibles côté serveur (server/api, durée de la prestation + 30 min de battement, horaires et absences du membre, délai minimum). Branche useBooking() dessus. Protège contre la double réservation (contrainte d'exclusion ou transaction). Plan et schéma d'abord.

---

## Lot 5 — Espace client et administration

> Lot 5, branche `lot-5-compte-admin`. Auth Supabase (e-mail + mot de passe, lien magique), pages Connexion, Mes rendez-vous (section 05), Mes informations, Mes préférences. Puis l'admin protégé par rôle : planning (section 06), réservations, clients, prestations, équipe, réglages (fichiers Admin-*). Plan d'abord.

---

## Lot 6 — E-mails, SMS, mise en production

> Lot 6, branche `lot-6-messages`. Gabarits e-mail de Emails-sms.dc.html (HTML compatible clients mail), envoi via Brevo en plan gratuit (confirmation, rappel J-1 par tâche planifiée, annulation), SMS simulés (projet de démonstration sans budget). Puis checklist de mise en production : variables d'environnement, SEO (meta, sitemap, données structurées HairSalon), performances Lighthouse ≥ 90, accessibilité, textes légaux complétés. Plan d'abord.
