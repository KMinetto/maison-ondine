# Maison Ondine — site et plateforme de réservation

Maison de coiffure fictive / réelle à Paris 3ᵉ (14 rue de Saintonge). Site vitrine, réservation en ligne, espace client, administration du salon.

## Stack

- **Nuxt 4** (Vue 3, `<script setup lang="ts">`), rendu hybride : pages publiques prérendues (SSG), compte et admin en SSR/CSR.
- **GSAP** (+ ScrollTrigger, ScrollSmoother, SplitText) pour les animations — uniquement côté client, dans `onMounted`, nettoyées avec `gsap.context()` / `ctx.revert()` au démontage.
- **@nuxt/fonts** : Cormorant Garamond (display) et Jost (texte).
- **Supabase** (Postgres + Auth, région UE) à partir du lot 4 — pas avant.
- **Brevo** (plan gratuit) pour les e-mails transactionnels (lot 6) ; SMS simulés (journalisés, jamais envoyés). Gabarits MJML dans `emails/`, voir `docs/emails.md`.
- Déploiement : Vercel, branché sur GitHub (préversion à chaque branche, production sur `main`).
- CSS : CSS natif + variables de `assets/css/tokens.css`. Pas de Tailwind, pas de bibliothèque UI.

N'ajoute aucune dépendance sans me la proposer d'abord.

## Maquettes : `design/`

Chaque fichier `.dc.html` est une maquette HTML (styles inline). Lis la **source** : textes, espacements, tailles et couleurs y sont exacts. Les blocs `{{ … }}` et `<sc-for>` sont des boucles de maquette : les données correspondantes sont dans le `<script>` en bas du fichier (`renderVals()`). Chaque section indique en en-tête le fichier Vue cible et les composants (ex. `pages/salon.vue`, `ServiceCard.vue`).

| Maquette | Contenu |
|---|---|
| `Accueil-et-systeme.dc.html` | Charte (01), accueil (02), prestations (03), tunnel 3 étapes (04), Mes rendez-vous (05), planning admin (06), mobile (07) |
| `Salon` · `Equipe` · `Contact` · `Cartes-cadeaux` · `Legal` · `Erreurs` | Pages publiques |
| `Confirmation` · `Connexion` · `Mes-informations` · `Mes-preferences` | Réservation et compte |
| `Admin-*` | Réservations, clients, prestations, équipe, réglages |
| `Mobile-1` · `Mobile-2` | Écrans 390 px |
| `Emails-sms` | Messages transactionnels |

Reproduis fidèlement la maquette ; si un point est ambigu ou irréalisable, demande avant d'inventer. Les zones hachurées « photo … » sont des emplacements d'image : utilise `<NuxtImg>` avec un placeholder.

## Charte (source de vérité : `assets/css/tokens.css`)

- Ivoire `#FBF7F1` fond · Sable `#F4EDE3` sections · Lin `#E2D9CC` filets · Encre `#241F1B` texte
- Grès texte secondaire : **`#6B6054`** (et non `#8C8074`, qui échoue au contraste AA sur Ivoire ; `#8C8074` reste autorisé pour les éléments décoratifs ≥ 24 px)
- Ondine `#1D5B63` accent · Ondine foncé `#12414A` survol · Ondine clair `#EAF1F0` sélection · Terre cuite `#9A3B2E` erreur / action destructive
- Rayons : 3 px boutons, 4 px cartes. Filets 1 px, pas d'ombre au repos.
- Transition : `350ms cubic-bezier(.2,.7,.3,1)` ; survol = bordure accent + translation 2–4 px + ombre douce.
- Sur-titre : 11 px, `letter-spacing: .22em`, majuscules.

## Conventions

- Composants dans `components/` : `ui/` (BaseButton, FormField, SlotButton, StatusBadge, SwitchField…), `sections/` (HeroSection, FeaturesSection…), `booking/`, `account/`, `admin/`.
- Contenus (prestations, équipe, textes) dans `content/` ou `data/*.ts` tant que la base n'existe pas — jamais en dur dans les composants.
- Mobile-first ; points de rupture 640 / 1024 / 1440.
- Accessibilité AA : vrais `<button>`/`<a>`, `<label>` sur chaque champ, `aria-label` sur les boutons-icônes, focus visible, `prefers-reduced-motion` respecté par toutes les animations GSAP.
- Français partout (contenus, messages d'erreur, commits).

## Méthode de travail

- Un lot à la fois (voir `docs/roadmap.md`). Commence chaque lot par un **plan** que je valide, puis code.
- Après chaque page : `npm run build` sans erreur, vérification visuelle à 390 et 1440 px.
- Commits petits et descriptifs, une branche par lot.
