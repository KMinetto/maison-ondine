# E-mails et SMS (lot 6)

Projet de démonstration sans budget :

- **E-mails** : Brevo, plan gratuit (300 e-mails par jour), par son API pour les messages de rendez-vous
  et par SMTP pour les e-mails de connexion de Supabase.
- **SMS** : jamais envoyés. Ils sont mis en forme comme les vrais et inscrits dans la table `messages` avec le statut
  `simulated` ; ils apparaissent dans la fiche client de l'administration.

## Messages

| Événement | E-mail | SMS (simulé) | Réglage du salon |
|---|---|---|---|
| Réservation (en ligne ou au comptoir) | Confirmation | Confirmation | Confirmation par e-mail |
| Déplacement (client ou salon) | Rendez-vous déplacé | — | Confirmation par e-mail |
| Veille du rendez-vous (≈ 10 h) | Rappel | Rappel | Rappel SMS J-1 (SMS seulement) |
| Annulation (client, salon, compte supprimé) | Annulation | Annulation | E-mail d'annulation |
| Formulaire de contact | Au salon (`NUXT_CONTACT_TO`) | — | — |

Les préférences du client s'appliquent aussi : « E-mail de confirmation » (confirmation, déplacement, rappel)
et « Rappel par SMS ».

Aucun envoi réel vers les adresses fictives (`@demo.maison-ondine.fr`, `@exemple.fr`, `@example.com`, `@invalid`) :
les données de démonstration ne consomment pas le quota Brevo.

## Fichiers

- `emails/*.mjml` : gabarits (maquette `Emails-sms.dc.html`), compilés par `npm run emails`
  (lancé automatiquement avant `dev` et `build`) dans `server/emails/templates.generated.ts`.
- `server/emails/texts.ts` : tous les textes des e-mails et SMS.
- `server/utils/notifications.ts` : qui reçoit quoi ; `server/utils/mailer.ts` : envoi Brevo et journal.
- `server/api/cron/reminders.get.ts` : rappel de la veille, appelé par Vercel chaque jour à 9 h UTC (`vercel.json`).
- `/api/appointments/:jeton/ics` : fichier agenda du bouton « Ajouter au calendrier » ; `/r/:jeton` : lien court des SMS.
- En développement, aperçu sur `http://localhost:3000/api/dev/emails?type=confirmation`
  (`moved`, `reminder`, `cancellation` ; ajouter `&sms=1` pour le SMS).

## Mise en place de Brevo

1. Créer un compte gratuit sur brevo.com.
2. **Expéditeur** : *Senders, Domains & Dedicated IPs → Senders → Add a sender*, avec une adresse que tu possèdes,
   puis valider le code reçu. Sans nom de domaine à soi, une adresse personnelle fonctionne, mais certains messages
   peuvent arriver dans les courriers indésirables.
3. **Clé API** : *SMTP & API → API Keys → Generate a new API key*.
4. **Clé SMTP** : *SMTP & API → SMTP*, noter le *Login* (`…@smtp-brevo.com`) et générer une *SMTP key*.
5. Dans `.env` (local) puis dans Vercel (*Settings → Environment Variables*, Production et Preview) :

   ```
   NUXT_PUBLIC_SITE_URL=https://maison-ondine-eta.vercel.app   (facultatif, voir production.md)
   NUXT_BREVO_API_KEY=xkeysib-…
   NUXT_MAIL_FROM=l'adresse vérifiée à l'étape 2
   NUXT_CONTACT_TO=l'adresse qui reçoit les messages du formulaire
   ```

## E-mails de connexion (Supabase)

Dans Supabase, **Authentication → Emails** :

1. **SMTP Settings → Enable custom SMTP** :
   - *Sender email* : l'adresse vérifiée dans Brevo ; *Sender name* : `Maison Ondine` ;
   - *Host* : `smtp-relay.brevo.com` ; *Port* : `587` ;
   - *Username* : le login SMTP Brevo ; *Password* : la clé SMTP.
2. **Templates** : pour chaque modèle, coller l'objet et le contenu du fichier correspondant de `emails/supabase/`
   (régénérés par `npm run emails && node scripts/build-auth-emails.ts`) :

   | Modèle Supabase | Fichier | Objet |
   |---|---|---|
   | Confirm sign up | `confirm.html` | Confirmez votre adresse — Maison Ondine |
   | Magic Link | `magic-link.html` | Votre lien de connexion — Maison Ondine |
   | Reset Password | `recovery.html` | Nouveau mot de passe — Maison Ondine |
   | Change Email Address | `email-change.html` | Confirmez votre nouvelle adresse — Maison Ondine |

3. **Rate Limits** : avec un SMTP personnalisé, Supabase autorise 30 e-mails par heure par défaut ; c'est suffisant.
