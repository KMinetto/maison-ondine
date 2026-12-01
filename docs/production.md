# Mise en production

Production : branche `main` sur Vercel. Chaque branche poussée donne une préversion.

## 1. Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Production | Preview | Rôle |
|---|---|---|---|
| `NUXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | Projet Supabase |
| `NUXT_PUBLIC_SUPABASE_KEY` | ✓ | ✓ | Clé publique Supabase |
| `NUXT_SUPABASE_SECRET_KEY` | ✓ | ✓ | Clé secrète Supabase (serveur seulement) |
| `CRON_SECRET` | ✓ | — | Protège `/api/cron/*` (Vercel l'envoie aux tâches planifiées) |
| `NUXT_PUBLIC_SITE_URL` | facultatif | — | Adresse publique ; par défaut, le domaine de production Vercel |
| `NUXT_BREVO_API_KEY` | ✓ | ✓ | Envoi des e-mails (voir `emails.md`) |
| `NUXT_MAIL_FROM` | ✓ | ✓ | Expéditeur vérifié dans Brevo |
| `NUXT_CONTACT_TO` | ✓ | ✓ | Destinataire du formulaire de contact |

Après tout changement de variable : **Redeploy** (les pages publiques sont prérendues au build).

Sans `NUXT_PUBLIC_SITE_URL`, l'adresse vient de `VERCEL_PROJECT_PRODUCTION_URL` : liens canoniques,
sitemap, `robots.txt`, aperçus de partage et liens des e-mails pointent vers la production, y compris sur les préversions.

## 2. Supabase

- Migrations appliquées : `npx supabase db push` (voir `supabase.md`).
- *Authentication → URL Configuration* : *Site URL* = adresse de production ; *Redirect URLs* = production,
  `https://*-<compte>.vercel.app/**` pour les préversions, `http://localhost:3000/**`.
- SMTP Brevo et gabarits d'e-mails de connexion : voir `emails.md`.
- Données de démonstration : `supabase/demo/seed-demo.sql` ; à retirer avec `seed-demo-clean.sql`.

## 3. Tâches planifiées (`vercel.json`)

| Tâche | Heure (UTC) | Rôle |
|---|---|---|
| `/api/cron/keep-alive` | 6 h | Évite la mise en veille du projet Supabase gratuit |
| `/api/cron/reminders` | 9 h (≈ 10 h à Paris) | Rappels de la veille |

Le plan gratuit de Vercel lance chaque tâche une fois par jour, à l'heure près.

## 4. Vérifications avant fusion dans `main`

- `npm run build` sans erreur.
- Pages publiques à 390 et 1440 px : accueil, salon, prestations, équipe, contact, cartes cadeaux, mentions légales, 404.
- Parcours : réservation, e-mail de confirmation, page « Gérer mon rendez-vous », connexion, espace client, administration.
- `/robots.txt` et `/sitemap.xml` pointent vers l'adresse de production.
- Lighthouse (onglet navigation privée, mode mobile puis ordinateur) sur la préversion.

## 5. Mesures Lighthouse

Production : `https://maison-ondine-eta.vercel.app` (le nom `maison-ondine.vercel.app` appartient à un autre site).
Les préversions sont protégées par l'authentification Vercel : Lighthouse en ligne de commande ne peut les mesurer.

Mesures du 1ᵉʳ décembre 2026 en production (Lighthouse 12, mobile = simulation 4G lente) :

| Page | Mobile | Ordinateur |
|---|---|---|
| Accueil | 94 | 100 |
| Le salon | 91 | 100 |
| Prestations | 95 | 100 |
| L'équipe | 92 | 100 |
| Contact | 97 | 99 |
| Cartes cadeaux | 94 | 100 |
| Mentions légales | 97 | 100 |

Accessibilité, bonnes pratiques et SEO : 100 partout. Les pages `/reservation`, `/connexion` et `/mot-de-passe`
ont un SEO à ~60 par choix (`noindex`).

Une première mesure juste après un déploiement peut être plus basse (cache Vercel encore vide) : relancer.

Ce qui pèse encore sur mobile : le JavaScript commun (Nuxt, GSAP, client Supabase ≈ 175 Ko compressés) et
les titres animés, masqués jusqu'au chargement du JavaScript (`[data-animate]`).
