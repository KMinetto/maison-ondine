# Supabase — mise en place et exploitation

La base (Postgres + Auth) est hébergée sur le plan gratuit de Supabase, sans Docker : les migrations
du dossier `supabase/migrations/` sont appliquées directement au projet en ligne.

## 1. Créer le projet

1. Sur [supabase.com](https://supabase.com), créer un projet **Maison Ondine**, région **UE** (Paris ou Francfort).
2. Noter le **mot de passe de la base** choisi à la création (demandé par `supabase link`).
3. Récupérer dans *Project Settings > API Keys* :
   - l'URL du projet (`https://<ref>.supabase.co`) ;
   - la clé **publishable** (`sb_publishable_…`) ;
   - la clé **secret** (`sb_secret_…`), à ne jamais exposer côté navigateur.

## 2. Variables d'environnement

Copier `.env.example` en `.env` (jamais commité) et le remplir :

| Variable | Valeur |
|---|---|
| `NUXT_PUBLIC_SUPABASE_URL` | URL du projet |
| `NUXT_PUBLIC_SUPABASE_KEY` | clé publishable |
| `NUXT_SUPABASE_SECRET_KEY` | clé secret |
| `CRON_SECRET` | longue chaîne aléatoire (protège `/api/cron/*`) |

Les mêmes variables vont dans Vercel : *Settings > Environment Variables* (Production et Preview).

## 3. Appliquer les migrations

```powershell
npx supabase login
npx supabase link --project-ref <ref>
npx supabase db push --remote
```

`<ref>` est l'identifiant du projet (le sous-domaine de l'URL). Sans `--remote`, la CLI vise une base locale (Docker). `db push --remote` applique dans l'ordre :

1. `…_initial_schema.sql` : tables, contrainte anti-chevauchement, RLS ;
2. `…_booking_functions.sql` : `book_appointment` et `reschedule_appointment` ;
3. `…_seed_data.sql` : réglages, équipe, horaires, prestations, habilitations.

Toute évolution du schéma passe par une **nouvelle** migration (`npx supabase migration new <nom>`), jamais par
la modification d'une migration déjà appliquée.

## 4. Mise en veille

Un projet gratuit sans activité pendant une semaine est mis en pause. La tâche planifiée de `vercel.json`
appelle `/api/cron/keep-alive` chaque jour à 6 h UTC pour l'éviter. Si le projet est malgré tout en pause,
le relancer depuis le tableau de bord Supabase (*Restore project*).

## 5. Authentification (lot 5)

Dans le tableau de bord Supabase, **Authentication** :

1. **URL Configuration**
   - *Site URL* : l'adresse de production (ex. `https://maison-ondine.vercel.app`).
   - *Redirect URLs* : ajouter `http://localhost:3000/**` et l'adresse des préversions Vercel (ex. `https://maison-ondine-*.vercel.app/**`).
2. **Providers → Email** : laisser *Confirm email* activé ; longueur minimale du mot de passe : 12.
3. **Emails → Templates** : traduire les gabarits (confirmation, lien magique, réinitialisation, changement d'adresse) en français. L'envoi intégré de Supabase est limité à quelques e-mails par heure ; Brevo prendra le relais au lot 6.

Les liens reçus reviennent sur `/connexion/retour` (connexion, confirmation) ou `/mot-de-passe?etape=nouveau` (réinitialisation).

### Donner l'accès à l'administration

Créer son compte sur `/connexion?mode=inscription`, confirmer l'adresse, puis dans le **SQL Editor** :

```sql
insert into public.staff_accounts (user_id, staff_id, role)
select id, 'lea', 'owner' from auth.users where email = 'mon-adresse@exemple.fr';
```

`role` vaut `owner` (tout) ou `staff` (planning et réservations). `staff_id` relie le compte à un membre de l'équipe (facultatif).

## Architecture

- Le navigateur ne lit ni n'écrit jamais les rendez-vous ou les clients directement : tout passe par
  `server/api`, qui utilise la clé secrète.
- La double réservation est impossible au niveau de la base : la contrainte `appointments_no_overlap`
  refuse deux rendez-vous actifs d'un même coiffeur qui se chevauchent, battement compris (erreur `23P01`,
  traduite en `409 slot_taken` par l'API).
- Les heures sont calculées en heure de Paris (`server/utils/paris.ts`), le serveur Vercel tournant en UTC.
- Les accès des clients connectés et de l'équipe (politiques RLS supplémentaires) arrivent au lot 5.
