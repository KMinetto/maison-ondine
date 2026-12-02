<div align="center">

<img src="public/images/og/ondine.jpg" alt="Maison Ondine — salle de coupe d'une maison de coiffure parisienne" width="100%">

# Maison Ondine

**Une maison de coiffure parisienne fictive, et toute la plateforme numérique qui va avec : site vitrine, réservation en ligne, espace client et administration du salon.**

[![Démo en ligne](https://img.shields.io/badge/D%C3%A9mo-maison--ondine--eta.vercel.app-1D5B63?style=flat-square)](https://maison-ondine-eta.vercel.app)
![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82?style=flat-square&logo=nuxt&logoColor=white)
![Vue 3](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-0AE448?style=flat-square&logo=greensock&logoColor=black)
![Vercel](https://img.shields.io/badge/D%C3%A9ploy%C3%A9%20sur-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

[**Voir la démonstration →**](https://maison-ondine-eta.vercel.app)

</div>

---

> [!NOTE]
> Maison Ondine est un **projet de portfolio**. Le salon, la société, l'équipe et les clients sont fictifs ; les rendez-vous pris sur le site de démonstration ne sont pas honorés et aucun paiement n'est possible. Ce n'est pas une commande client.

## Sommaire

- [Présentation](#présentation)
- [Aperçu](#aperçu)
- [Problématiques métiers](#problématiques-métiers)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Focus sur les choix techniques](#focus-sur-les-choix-techniques)
- [Design et expérience utilisateur](#design-et-expérience-utilisateur)
- [Installation locale](#installation-locale)
- [Déploiement](#déploiement)
- [Limitations et pistes d'évolution](#limitations-et-pistes-dévolution)
- [Auteur](#auteur)
- [Licence](#licence)

## Présentation

Maison Ondine est une maison de coiffure haut de gamme imaginaire, installée dans un ancien atelier du Marais (Paris 3ᵉ). Coupe, couleur végétale, balayage, soins : six personnes, une ambiance calme, une identité éditoriale sobre.

Le projet est né d'une question de développeur freelance : **à quoi ressemblerait la plateforme complète d'un salon indépendant, si on la construisait sérieusement ?** Pas seulement un site vitrine, mais l'ensemble du parcours :

- le client découvre le salon, choisit une prestation, un coiffeur et un créneau réellement disponible ;
- il reçoit une confirmation, peut déplacer ou annuler son rendez-vous, puis retrouver son historique dans un espace personnel ;
- l'équipe gère son planning, ses clients, sa carte de prestations et les règles de réservation depuis une administration dédiée.

Le projet a été mené par lots successifs (fondations, vitrine, tunnel, backend, compte et administration, messages et mise en production), chacun sur sa propre branche et validé par une préversion Vercel, à partir de maquettes HTML conservées dans [`design/`](design/).

## Aperçu

### Site vitrine — ordinateur et mobile

<table>
  <tr>
    <td width="72%"><img src="docs/screenshots/accueil-desktop.png" alt="Page d'accueil sur ordinateur : titre « Le calme, puis le geste juste. », boutons de réservation et photo du salon"></td>
    <td width="28%"><img src="docs/screenshots/accueil-mobile.png" alt="Page d'accueil sur mobile (390 px) : titre, bouton Prendre rendez-vous et photo en bandeau"></td>
  </tr>
</table>

### Réservation en ligne

<img src="docs/screenshots/reservation-creneaux.png" alt="Étape 2 du tunnel de réservation : choix du jour, créneaux du matin et de l'après-midi, créneaux déjà réservés barrés, récapitulatif à droite">

*Étape 2 du tunnel : nombre de créneaux libres par jour, créneaux déjà pris barrés, récapitulatif mis à jour en continu.*

<img src="docs/screenshots/email-confirmation.png" alt="E-mail de confirmation : récapitulatif du rendez-vous, bouton Ajouter au calendrier, liens Déplacer et Annuler">

*E-mail de confirmation (gabarit MJML) : récapitulatif, fichier agenda, liens pour déplacer ou annuler et date limite d'annulation gratuite.*

### Espace client

<img src="docs/screenshots/compte-rendez-vous.png" alt="Espace client : prochain rendez-vous avec actions Déplacer, Ajouter au calendrier et Annuler, historique, fiche et solde de carte cadeau">

*Mes rendez-vous : prochain rendez-vous et ses actions, historique, fiche coiffure et solde de carte cadeau.*

### Administration

<img src="docs/screenshots/admin-planning.png" alt="Planning de l'administration en vue Semaine : indicateurs de la semaine, filtres par coiffeur, rendez-vous par colonne et jour de fermeture hachuré">

*Planning en vue Semaine : indicateurs de la période, filtres par coiffeur, jours de fermeture et équipe présente.*

<img src="docs/screenshots/admin-fiche-client.png" alt="Liste des clients avec filtres et fiche client ouverte : fiche coiffure, consentements, derniers rendez-vous et messages envoyés">

*Clients : recherche, filtres par segment, pagination et fiche détaillée (fiche coiffure, consentements, derniers rendez-vous, messages envoyés).*

> Les clients visibles dans l'administration sont fictifs, issus du jeu de démonstration (`@demo.maison-ondine.fr`).

## Problématiques métiers

| Besoin d'un salon indépendant | Réponse apportée par le projet |
|---|---|
| **Affirmer une image de marque** | Direction artistique éditoriale (typographies, palette, photographies, animations), cohérente du site jusqu'aux e-mails. |
| **Présenter clairement la carte** | Page Prestations alimentée par la base : catégories, durée, prix (« dès » quand il varie), coiffeurs habilités. |
| **Réduire les appels pour prendre rendez-vous** | Tunnel de réservation en trois étapes, créneaux calculés en temps réel à partir des horaires, pauses, absences et rendez-vous existants. |
| **Limiter les rendez-vous manqués** | E-mail de confirmation, rappel la veille, lien « Gérer mon rendez-vous » pour déplacer ou annuler soi-même, fichier agenda (.ics). |
| **Connaître ses clients** | Fiche client côté équipe (coiffeur habituel, formule couleur, type de cheveux, note privée, historique des messages envoyés). |
| **Centraliser l'outil de travail** | Planning semaine / jour, saisie des rendez-vous au comptoir, gestion de l'équipe, de la carte et des règles du salon dans une seule interface. |
| **Respecter les données personnelles** | Bandeau de consentement (aucune mesure d'audience), export des données du client en JSON, suppression de compte avec anonymisation. |

## Fonctionnalités

Légende : ✅ implémenté · 🟡 partiel · 🧪 simulé / données de démonstration

### Site vitrine

| | Fonctionnalité | Intérêt |
|---|---|---|
| ✅ | Accueil, Le salon, Prestations, L'équipe, Contact, Cartes cadeaux, Mentions légales, page 404 | Présenter la maison et son savoir-faire. |
| ✅ | Carte des prestations et page équipe lues dans la base, régénérées au plus toutes les heures (ISR) | Une modification faite dans l'administration apparaît sur le site sans redéploiement. |
| ✅ | Formulaire de contact avec sujets, consentement et champ anti-robot ; message envoyé au salon par e-mail | Recevoir les demandes (devis mariage, questions) avec l'adresse du visiteur en « Répondre à ». |
| ✅ | Plan interactif MapLibre (tuiles OpenFreeMap), chargé uniquement après consentement | Situer le salon sans déposer de traceur tiers par défaut. |
| ✅ | Bandeau cookies : seul le contenu externe (la carte) demande un accord, conservé 6 mois | Conformité RGPD sans outil tiers. |
| ✅ | Données structurées `HairSalon` (JSON-LD), sitemap, `robots.txt`, balises Open Graph, `noindex` sur le compte, le tunnel et l'administration | Référencement local. |

### Réservation en ligne

| | Fonctionnalité | Intérêt |
|---|---|---|
| ✅ | Tunnel en 3 étapes : prestation → coiffeur et créneau → coordonnées, avec récapitulatif | Prendre rendez-vous en quelques minutes, à toute heure. |
| ✅ | Option « Peu importe » : le premier coiffeur habilité et libre est attribué | Maximiser les créneaux proposés. |
| ✅ | Créneaux calculés côté serveur (horaires du salon et de chaque coiffeur, pauses, absences, fermetures, battement, délai minimum, horizon de réservation) | Ne jamais proposer un créneau impossible. |
| ✅ | Double réservation impossible, garantie par la base ; en cas de conflit, proposition des 3 créneaux libres les plus proches | Fiabilité du planning, même si deux clients valident en même temps. |
| ✅ | Brouillon conservé pendant la session (rechargement de page sans perte) | Confort sur mobile. |
| ✅ | Page « Gérer mon rendez-vous » par lien unique : déplacer, annuler (gratuit jusqu'à 24 h avant, délai réglable), ajouter à son agenda (.ics) | Autonomie du client, moins d'appels au salon. |
| ✅ | Plafond de rendez-vous actifs par client | Éviter les réservations abusives. |

### Espace client

| | Fonctionnalité | Intérêt |
|---|---|---|
| ✅ | Inscription et connexion par e-mail + mot de passe ou lien magique, réinitialisation du mot de passe | Accès simple, sans mot de passe si on le souhaite. |
| ✅ | Rattachement automatique des rendez-vous pris sans compte, dès que l'adresse est confirmée | Le client retrouve tout son historique. |
| ✅ | Mes rendez-vous : à venir, historique, suggestion de « retouche » calculée d'après le rythme habituel des visites | Fidélisation. |
| ✅ | Mes informations et Mes préférences (coiffeur préféré, confirmations par e-mail, rappel SMS, newsletter) | Contrôle des communications. |
| ✅ | Export de ses données (JSON) et suppression du compte avec anonymisation | Droits RGPD d'accès et d'effacement. |
| 🟡 | Rattacher une carte cadeau à son compte à partir de son code | Le code est vérifié en base, mais aucune carte n'est émise par le site (voir ci-dessous). |

### Administration du salon

Accès protégé par rôle : **owner** (tout) ou **staff** (planning et réservations).

| | Fonctionnalité | Intérêt |
|---|---|---|
| ✅ | Planning en vue Semaine et Jour, par coiffeur, avec horaires, pauses, fermetures et indicateurs de la période (rendez-vous, taux de remplissage, chiffre prévisionnel, annulations) | Vue d'ensemble de l'activité. |
| ✅ | Création d'un rendez-vous au comptoir, déplacement (jour, heure, coiffeur), statut (terminé, absent, annulé) et note interne | Tenir l'agenda à jour en temps réel. |
| ✅ | Liste des réservations avec recherche et filtres (période, coiffeur) | Retrouver un rendez-vous rapidement. |
| ✅ | Clients : recherche, segments (réguliers, nouveaux, à relancer, carte cadeau), création, fiche coiffure (formule couleur, type de cheveux, note privée), historique des e-mails et SMS | Personnaliser l'accueil. |
| ✅ | Prestations : création, modification, archivage, ordre d'affichage, coiffeurs habilités | Faire vivre la carte sans développeur. |
| ✅ | Équipe : horaires hebdomadaires, pauses, absences, visibilité sur le site et en réservation | Refléter la réalité du salon dans les créneaux proposés. |
| ✅ | Réglages : battement, délai minimum, horizon, pas des créneaux, délai d'annulation, horaires d'ouverture, fermetures exceptionnelles, notifications | Adapter les règles métier sans toucher au code. |

### Messages transactionnels

| | Fonctionnalité | Intérêt |
|---|---|---|
| ✅ | E-mails de confirmation, déplacement, rappel la veille et annulation, envoyés via l'API Brevo | Informer le client à chaque étape. |
| ✅ | E-mails d'authentification (confirmation, lien magique, mot de passe, changement d'adresse) aux couleurs de la maison, envoyés par Supabase via le SMTP Brevo | Cohérence de marque jusque dans la boîte de réception. |
| ✅ | Rappel quotidien par tâche planifiée Vercel, protégé contre les doubles envois | Moins de rendez-vous oubliés. |
| ✅ | Respect des réglages du salon et des préférences du client | Ne pas sur-solliciter. |
| 🧪 | **SMS simulés** : rédigés comme de vrais SMS, jamais envoyés, journalisés et visibles dans la fiche client | Démontrer le parcours sans budget d'envoi. |
| 🧪 | Aucun envoi réel vers les adresses de démonstration (`@demo.maison-ondine.fr`, `@exemple.fr`…) ; sans clé Brevo, les e-mails sont seulement journalisés | Protéger le quota gratuit. |

### Cartes cadeaux

| | Fonctionnalité | Détail |
|---|---|---|
| ✅ | Composition d'une carte (montant libre ou prestation, message, mode de remise) avec aperçu en direct | Interface complète côté visiteur. |
| 🟡 | Table `gift_cards` en base, rattachement d'un code à un compte, affichage dans l'espace client et l'export | Modèle de données prêt. |
| ⏳ | Paiement et émission des cartes | **Non développés** : le bouton indique « Paiement en ligne bientôt disponible — achat possible en salon ». |

## Stack technique

| Catégorie | Technologie | Rôle dans le projet |
|---|---|---|
| **Frontend** | [Nuxt 4](https://nuxt.com) · Vue 3 · TypeScript | Application universelle : pages publiques prérendues ou en ISR, tunnel rendu côté navigateur, compte et administration à la demande. Composants en `<script setup lang="ts">`. |
| | CSS natif + variables | Jetons de design dans `app/assets/css/tokens.css`, sans framework CSS ni bibliothèque de composants. |
| | `@nuxt/fonts` | Cormorant Garamond et Jost, auto-hébergées. |
| | `@nuxt/image` | Images WebP redimensionnées (qualité 80). |
| | `@nuxtjs/sitemap` | Sitemap des pages publiques. |
| | MapLibre GL + OpenFreeMap | Carte du salon, chargée à la demande après consentement. |
| **Animations** | GSAP (ScrollTrigger, ScrollSmoother, SplitText) | Révélations au défilement, titres découpés, parallaxe, défilement adouci ; côté client uniquement. |
| **Backend** | Nitro (routes `server/api`) | API REST : catalogue, disponibilités, réservation, compte, administration, tâches planifiées. |
| **Base de données** | Supabase Postgres (région UE) | Schéma relationnel, contrainte d'exclusion, fonctions PL/pgSQL, déclencheurs, Row Level Security. |
| **Authentification** | Supabase Auth via `@nuxtjs/supabase` | E-mail + mot de passe, lien magique, session par cookie, rôles d'équipe dans `staff_accounts`. |
| **E-mails** | MJML | Gabarits responsives compilés en HTML avant chaque `dev` / `build`. |
| | Brevo (plan gratuit) | API pour les messages de rendez-vous, SMTP pour les e-mails d'authentification Supabase. |
| **Déploiement** | Vercel | Préversion par branche, production sur `main`, ISR, tâches planifiées (`vercel.json`). |
| **Outillage** | npm · Supabase CLI (via `npx`) · scripts Node | Installation, migrations, compilation des gabarits d'e-mail. |

## Architecture

```mermaid
flowchart LR
    subgraph Navigateur
        P["Pages Nuxt<br/>vitrine · tunnel · compte · admin"]
        SB["Client Supabase<br/>(authentification seulement)"]
    end

    subgraph Vercel
        R["Rendu Nuxt<br/>SSG · ISR · SSR"]
        API["server/api (Nitro)<br/>disponibilités · réservation<br/>compte · admin · contact"]
        CRON["Vercel Cron<br/>rappels J-1 · keep-alive"]
    end

    subgraph Supabase["Supabase (UE)"]
        AUTH["Auth"]
        DB[("Postgres<br/>RLS · contrainte d'exclusion<br/>fonctions PL/pgSQL")]
    end

    BREVO["Brevo<br/>API + SMTP"]
    MAP["OpenFreeMap<br/>(après consentement)"]

    P -->|"$fetch"| API
    P --> R
    SB <--> AUTH
    API -->|"vérifie la session"| AUTH
    API -->|"clé secrète"| DB
    R --> API
    CRON --> API
    API -->|"e-mails transactionnels"| BREVO
    AUTH -->|"e-mails de connexion"| BREVO
    P -.-> MAP
```

**Séparation des responsabilités**

- **Le navigateur ne lit ni n'écrit jamais directement les rendez-vous ou les clients.** Le client Supabase du navigateur ne sert qu'à l'authentification ; toutes les données passent par `server/api`, qui vérifie la session (cookie) et le rôle, puis interroge la base avec la clé secrète.
- **Les règles critiques vivent dans la base** : chevauchement interdit, création et déplacement de rendez-vous dans des fonctions PL/pgSQL réservées au rôle serveur, rattachement compte ↔ fiche client par déclencheur.
- **Les contenus éditoriaux sont séparés des composants** (`app/data/*.ts`) ; les données vivantes (carte, équipe, horaires) viennent de la base.
- **Les types sont partagés** entre client et serveur (`shared/types/`).

**Stratégie de rendu** (`nuxt.config.ts`)

| Routes | Rendu |
|---|---|
| `/`, `/salon`, `/contact`, `/cartes-cadeaux`, `/mentions-legales` | Prérendues au build (SSG) |
| `/prestations`, `/equipe` | ISR, régénérées au plus toutes les heures |
| `/reservation/**` | Rendu côté navigateur, données via l'API |
| `/compte/**`, `/admin/**`, `/connexion` | Rendu à la demande, protégés par middleware |

**Arborescence simplifiée**

```text
maison-ondine/
├── app/
│   ├── assets/css/        # tokens.css (charte), base.css, utilities.css
│   ├── components/
│   │   ├── ui/            # BaseButton, FormField, SlotButton, StatusBadge, SwitchField…
│   │   ├── sections/      # HeroSection, ServiceRow, TeamCard, ContactMap…
│   │   ├── booking/       # étapes du tunnel, récapitulatif, conflit de créneau
│   │   ├── account/       # cartes de rendez-vous, historique, profil
│   │   ├── admin/         # WeekCalendar, AppointmentPanel, ClientRecord, ScheduleEditor…
│   │   └── layout/        # en-tête, menu mobile, pied de page, bandeau cookies
│   ├── composables/       # useBooking, useAuth, useAdmin, useSectionAnimation…
│   ├── data/              # textes et contenus éditoriaux
│   ├── layouts/           # default, booking, auth, account, admin
│   ├── middleware/        # auth, guest, admin (rôles)
│   └── pages/             # routes publiques, /reservation, /compte, /admin
├── server/
│   ├── api/               # routes REST (public, account, admin, cron)
│   ├── utils/             # agenda (créneaux), mailer, notifications, heure de Paris…
│   └── emails/            # textes des e-mails et SMS
├── shared/types/          # types partagés client / serveur
├── supabase/
│   ├── migrations/        # schéma, fonctions, données initiales
│   └── demo/              # jeu de démonstration et son nettoyage
├── emails/                # gabarits MJML et e-mails d'authentification
├── design/                # maquettes HTML de référence
├── docs/                  # Supabase, e-mails, mise en production, photos
└── vercel.json            # tâches planifiées
```

## Focus sur les choix techniques

### Une double réservation impossible, par construction

Plutôt que de compter sur une vérification applicative (sujette aux accès concurrents), chaque rendez-vous stocke sa **plage bloquée** (durée + battement) dans une colonne `tstzrange`. Une **contrainte d'exclusion GiST** interdit à deux rendez-vous actifs d'un même coiffeur de se chevaucher :

```sql
constraint appointments_no_overlap exclude using gist (staff_id with =, blocked with &&)
    where (status in ('pending', 'confirmed'))
```

Côté API, l'erreur Postgres `23P01` est interceptée : avec « Peu importe », le coiffeur suivant est essayé ; sinon, l'agenda est relu et l'API répond `409 slot_taken` avec les trois créneaux libres les plus proches, que le tunnel propose aussitôt.

### Un moteur de disponibilités paramétrable

[`server/utils/agenda.ts`](server/utils/agenda.ts) charge en parallèle les règles du salon, les horaires, pauses, absences, fermetures et rendez-vous de l'horizon, puis détermine pour chaque coiffeur habilité si un créneau est **proposable** (ouvert, au travail, hors pause, avant la dernière heure de début, après le délai minimum) et **libre**. Toutes ces règles sont modifiables depuis l'administration. Les heures sont calculées en **heure de Paris** ([`server/utils/paris.ts`](server/utils/paris.ts)), le serveur Vercel tournant en UTC.

### Sécurité des accès en couches

- **RLS activée sur toutes les tables** ; seuls le catalogue, l'équipe visible et les horaires sont lisibles publiquement.
- Les fonctions sensibles (`book_appointment`, `reschedule_appointment`, `admin_book_appointment`, `admin_move_appointment`) ont leur droit d'exécution **retiré** à `anon` et `authenticated`, et accordé au seul `service_role`.
- Chaque route serveur vérifie la session (`requireUser`, `requireCustomer`) ou le rôle (`requireStaff(event, ['owner'])`) ; le middleware `admin` applique les mêmes rôles côté interface.
- Les rendez-vous sans compte sont gérés par un **jeton aléatoire** dans un lien unique ; les routes `/api/cron/*` exigent un secret partagé.
- Validation systématique des entrées (formats de date et d'heure, uuid, listes de valeurs autorisées pour les réglages, textes nettoyés et tronqués) et champ piège anti-robot sur les formulaires publics.

### Compte et fiche client réconciliés automatiquement

Un déclencheur `security definer` sur `auth.users` relie un compte à la fiche portant la même adresse dès sa confirmation : les rendez-vous pris sans compte apparaissent dans l'espace client. En cas de changement d'adresse vers une fiche existante, les historiques sont fusionnés.

### Messages fiables et traçables

Chaque e-mail ou SMS passe par [`server/utils/mailer.ts`](server/utils/mailer.ts) et est **journalisé** dans la table `messages` (`sent`, `simulated` ou `failed`), visible dans la fiche client. Le rappel de la veille marque chaque rendez-vous (`reminder_sent_at`) **avant** l'envoi, si bien que deux exécutions simultanées n'envoient jamais deux rappels ; un rendez-vous déplacé peut à nouveau être rappelé.

### Gabarits d'e-mail compilés au build

Les gabarits MJML de `emails/` sont compilés par `npm run emails` (lancé automatiquement avant `dev`, `build` et après `npm install`) en un module TypeScript consommé par le serveur. Un aperçu est disponible en développement sur `/api/dev/emails`.

### Composants réutilisables et état du tunnel

Une bibliothèque `ui/` sert l'ensemble du site, présentée sur une page `/styleguide` (hors sitemap). Le tunnel s'appuie sur `useBooking()` et `useBookingDraft()`, qui conservent les choix en `sessionStorage`.

## Design et expérience utilisateur

- **Direction artistique** : éditoriale et calme, inspirée d'un atelier parisien (lumière du nord, carreaux de ciment, bois clair). Filets de 1 px, pas d'ombre au repos, rayons discrets (3 px boutons, 4 px cartes).
- **Palette** (`tokens.css`) :

  | Ivoire | Sable | Lin | Encre | Grès | Ondine | Ondine foncé | Terre cuite |
  |---|---|---|---|---|---|---|---|
  | `#FBF7F1` | `#F4EDE3` | `#E2D9CC` | `#241F1B` | `#6B6054` | `#1D5B63` | `#12414A` | `#9A3B2E` |
  | fond | sections | filets | texte | texte secondaire | accent | survol | erreur |

  Le gris secondaire a été assombri (`#6B6054`) pour respecter le contraste AA sur fond ivoire.
- **Typographies** : *Cormorant Garamond* (titres, romain et italique) et *Jost* (texte, 400/500).
- **Interactions** : transitions de 350 ms `cubic-bezier(.2,.7,.3,1)` ; au survol, bordure accent, légère translation et ombre douce.
- **Animations GSAP** : titres découpés avec SplitText, révélations au défilement, parallaxe des photos, défilement adouci (ScrollSmoother) réservé aux souris. Avec `prefers-reduced-motion`, tout s'affiche immédiatement ; un filet de sécurité affiche le contenu si le JavaScript ne se charge pas.
- **Responsive** : mobile-first, points de rupture 640 / 1024 / 1440 px, écrans mobiles dédiés (menu mobile, tunnel et espace client maquettés à 390 px).
- **Accessibilité** : vrais boutons et liens, libellés sur chaque champ, `aria-label` sur les boutons-icônes, lien d'évitement, focus visible, annonces `role="status"` / `role="alert"`, texte découpé restitué aux lecteurs d'écran.
- **Photographies** : visuels générés par IA à partir d'une direction artistique commune (voir [`docs/photos.md`](docs/photos.md)) ; ils ne représentent ni un lieu ni des personnes réels.

### Mesures Lighthouse

Mesures relevées en production le 1ᵉʳ décembre 2026 (Lighthouse 12, mobile en simulation 4G lente), détaillées dans [`docs/production.md`](docs/production.md) :

| Page | Performance mobile | Performance ordinateur |
|---|---|---|
| Accueil | 94 | 100 |
| Le salon | 91 | 100 |
| Prestations | 95 | 100 |
| L'équipe | 92 | 100 |
| Contact | 97 | 99 |
| Cartes cadeaux | 94 | 100 |
| Mentions légales | 97 | 100 |

Accessibilité, bonnes pratiques et SEO : 100 sur ces pages. Ces scores automatisés ne remplacent pas un audit d'accessibilité manuel.

## Installation locale

### Prérequis

- [Node.js](https://nodejs.org) 20 ou plus récent, et npm
- Un projet [Supabase](https://supabase.com) (le plan gratuit suffit) — le projet utilise une base en ligne, sans Docker
- Facultatif : un compte [Brevo](https://www.brevo.com) pour l'envoi réel des e-mails

### 1. Cloner et installer

```bash
git clone https://github.com/KMinetto/maison-ondine.git
cd maison-ondine
npm install
```

`npm install` compile aussi les gabarits d'e-mail et prépare Nuxt (`postinstall`).

### 2. Variables d'environnement

Copier `.env.example` en `.env` et le compléter :

| Variable | Obligatoire | Rôle |
|---|---|---|
| `NUXT_PUBLIC_SUPABASE_URL` | oui | URL du projet Supabase |
| `NUXT_PUBLIC_SUPABASE_KEY` | oui | Clé publique (`sb_publishable_…`) |
| `NUXT_SUPABASE_SECRET_KEY` | oui | Clé secrète (`sb_secret_…`), **serveur uniquement** |
| `CRON_SECRET` | pour les tâches planifiées | Protège `/api/cron/*` |
| `NUXT_PUBLIC_SITE_URL` | non | Adresse publique (canonique, sitemap, liens des e-mails) ; par défaut `http://localhost:3000` en local |
| `NUXT_BREVO_API_KEY` | non | Sans clé, les e-mails sont seulement journalisés |
| `NUXT_MAIL_FROM` · `NUXT_MAIL_FROM_NAME` · `NUXT_MAIL_REPLY_TO` | non | Expéditeur vérifié dans Brevo et adresse de réponse |
| `NUXT_CONTACT_TO` | non | Destinataire du formulaire de contact (par défaut : l'expéditeur) |

### 3. Base de données

```bash
npx supabase login
npx supabase link --project-ref <ref-du-projet>
npx supabase db push --remote
```

L'option `--remote` est indispensable : le projet travaille directement sur la base Supabase en ligne, sans instance locale (Docker).

Les migrations de `supabase/migrations/` créent le schéma, les fonctions de réservation et les données initiales (réglages, équipe, horaires, prestations).

**Données de démonstration (facultatif)** : exécuter `supabase/demo/seed-demo.sql` dans le *SQL Editor* de Supabase (30 clients fictifs et leurs rendez-vous autour de la date du jour) ; `seed-demo-clean.sql` les retire.

**Accès à l'administration** : créer un compte sur `/connexion?mode=inscription`, confirmer l'adresse, puis dans le *SQL Editor* :

```sql
insert into public.staff_accounts (user_id, staff_id, role)
select id, 'lea', 'owner' from auth.users where email = 'votre-adresse@exemple.fr';
```

La configuration de l'authentification (URL de redirection, SMTP, gabarits) est détaillée dans [`docs/supabase.md`](docs/supabase.md) et [`docs/emails.md`](docs/emails.md).

### 4. Lancer le projet

```bash
npm run dev        # serveur de développement sur http://localhost:3000
npm run build      # build de production
npm run preview    # aperçu local du build
npm run emails     # recompiler les gabarits MJML
```

Aperçu des e-mails en développement : `http://localhost:3000/api/dev/emails?type=confirmation` (`moved`, `reminder`, `cancellation` ; `&sms=1` pour le SMS).

> [!NOTE]
> Le projet ne contient pas de suite de tests automatisés ni de linter configuré. La validation repose sur `npm run build`, des vérifications visuelles à 390 et 1440 px et des mesures Lighthouse (voir [`docs/production.md`](docs/production.md)).

## Déploiement

Le site est déployé sur **Vercel**, connecté au dépôt GitHub :

- chaque branche poussée produit une **préversion** ; la branche `main` est la **production** ;
- les variables d'environnement sont déclarées dans Vercel (Production et Preview) ; les pages publiques étant prérendues, un changement de variable demande un redéploiement ;
- sans `NUXT_PUBLIC_SITE_URL`, l'adresse publique est déduite de `VERCEL_PROJECT_PRODUCTION_URL` ;
- deux **tâches planifiées** sont déclarées dans [`vercel.json`](vercel.json) :

  | Route | Heure (UTC) | Rôle |
  |---|---|---|
  | `/api/cron/keep-alive` | 6 h | Évite la mise en veille du projet Supabase gratuit |
  | `/api/cron/reminders` | 9 h (≈ 10 h à Paris) | Rappels des rendez-vous du lendemain |

La procédure complète et la liste de vérifications avant fusion sont dans [`docs/production.md`](docs/production.md).

## Limitations et pistes d'évolution

**Limitations actuelles**

- **Pas de paiement** : ni acompte à la réservation, ni achat de carte cadeau en ligne ; aucune carte cadeau n'est émise par le site.
- **SMS simulés** : jamais envoyés, uniquement journalisés.
- **Pas de tests automatisés** (unitaires, intégration ou end-to-end) ni de CI au-delà du build Vercel.
- **Types Supabase non générés** : les lignes de la base sont typées manuellement côté serveur.
- **Accès administrateur** attribué par une requête SQL, sans écran d'invitation.
- **Hébergement gratuit** : tâches planifiées une fois par jour, projet Supabase maintenu éveillé par une tâche dédiée, quota d'e-mails Brevo limité.
- Pas de domaine personnalisé : certains e-mails peuvent arriver en courrier indésirable.

**Pistes d'amélioration envisageables**

- Tests du moteur de disponibilités (cas limites : pauses, fermetures, changement d'heure) et parcours end-to-end du tunnel.
- Paiement en ligne (acompte, cartes cadeaux) via un prestataire comme Stripe.
- Génération des types depuis le schéma (`supabase gen types`).
- Invitation des membres de l'équipe depuis l'administration.
- Envoi réel des SMS via un fournisseur dédié.

## Auteur

Projet conçu et développé par **Kilian Minetto**, développeur web freelance, comme réalisation personnelle pour son portfolio : de la maquette à la mise en production, en passant par le modèle de données, l'API, l'interface et les e-mails.

[![GitHub](https://img.shields.io/badge/GitHub-KMinetto-181717?style=flat-square&logo=github)](https://github.com/KMinetto)

## Licence

© 2026 KMinetto — **tous droits réservés**. Aucune licence open source n'est accordée.

Le code est public pour être consulté et évalué. Toute reproduction, modification, redistribution ou exploitation commerciale demande l'autorisation écrite préalable de l'auteur. Les bibliothèques, polices et autres ressources tierces restent soumises à leurs propres licences.

Conditions complètes : [LICENSE.md](LICENSE.md).
