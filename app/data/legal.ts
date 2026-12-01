/*
 * Pages légales (maquette 23). Maison Ondine est un salon fictif (projet de portfolio) :
 * société, SIRET et responsable sont fictifs. Une valeur entre crochets s'afficherait
 * comme une étiquette « à compléter ».
 */
export interface LegalRow {
    label: string
    value: string
}

export interface LegalSection {
    title: string
    rows: LegalRow[]
    /** Paragraphe d'introduction facultatif */
    intro?: string
}

export interface LegalChapter {
    id: string
    nav: string
    sections: LegalSection[]
}

export const legalPage = {
    overline: 'Informations légales',
    title: 'Mentions légales',
    notice: "Projet de démonstration : Maison Ondine est un salon fictif. La société, le SIRET et les personnes citées sont fictifs, et les rendez-vous pris sur ce site ne sont pas honorés.",
    manageCookies: 'Gérer mes cookies',
};

export const legalChapters: LegalChapter[] = [
    {
        id: 'mentions',
        nav: 'Mentions légales',
        sections: [
            {
                title: 'Éditeur du site',
                rows: [
                    { label: 'Dénomination', value: 'Maison Ondine SAS (société fictive)' },
                    { label: 'Forme & capital', value: 'SAS au capital de 10 000 €' },
                    { label: 'SIRET', value: '000 000 000 00000 (fictif)' },
                    { label: 'Siège', value: '14 rue de Saintonge, 75003 Paris' },
                    { label: 'Directeur de la publication', value: 'Léa Vanneau, gérante (personnage fictif)' },
                    { label: 'Contact', value: 'bonjour@maison-ondine.fr · 01 84 22 09 17' },
                ],
            },
            {
                title: 'Hébergeur',
                rows: [
                    { label: 'Dénomination', value: 'Vercel Inc.' },
                    { label: 'Adresse', value: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis' },
                    { label: 'Site', value: 'vercel.com' },
                ],
            },
        ],
    },
    {
        id: 'cgv',
        nav: 'Conditions de réservation',
        sections: [
            {
                title: 'Conditions de réservation',
                rows: [
                    { label: 'Annulation', value: "Gratuite jusqu'à 24 h avant le rendez-vous, par lien e-mail, espace client ou téléphone." },
                    { label: 'Retard', value: 'Au-delà de quinze minutes, le geste peut être adapté ou reporté.' },
                    { label: 'Paiement', value: "En salon, à l'issue de la prestation." },
                    { label: 'Absence', value: "Une absence sans prévenir est notée sur la fiche client. Merci d'annuler en ligne ou de nous appeler." },
                ],
            },
            {
                title: 'Médiation de la consommation',
                rows: [
                    { label: 'Médiateur', value: 'Sans objet : salon fictif, aucune prestation vendue.' },
                ],
            },
        ],
    },
    {
        id: 'confidentialite',
        nav: 'Confidentialité',
        sections: [
            {
                title: 'Données personnelles',
                rows: [
                    { label: 'Responsable', value: 'Maison Ondine SAS (fictive), 14 rue de Saintonge, 75003 Paris' },
                    { label: 'Finalités', value: 'Gestion des rendez-vous, rappels, relation client, cartes cadeaux.' },
                    { label: 'Durée', value: 'Fiche client et rendez-vous : 3 ans après le dernier rendez-vous. Messages envoyés et demandes de contact : 1 an.' },
                    { label: 'Sous-traitants', value: 'Supabase (base de données, Union européenne), Vercel (hébergement), Brevo (envoi des e-mails, France).' },
                    { label: 'Vos droits', value: "Accès, rectification, effacement, portabilité, opposition — par e-mail ou depuis l'espace client." },
                    { label: 'Réclamation', value: 'CNIL — cnil.fr' },
                ],
            },
        ],
    },
    {
        id: 'cookies',
        nav: 'Cookies',
        sections: [
            {
                title: 'Cookies',
                intro: "Ce site ne mesure pas sa fréquentation et ne dépose aucun cookie publicitaire. Seuls les médias externes demandent votre accord.",
                rows: [
                    { label: 'Nécessaires', value: 'Session, panier de réservation, sécurité, mémorisation de vos choix (cookie « ondine-consent », 6 mois). Toujours actifs.' },
                    { label: 'Médias externes', value: "Carte interactive OpenFreeMap sur la page Contact. Chargée uniquement avec votre accord." },
                ],
            },
        ],
    },
    {
        id: 'accessibilite',
        nav: 'Accessibilité',
        sections: [
            {
                title: 'Déclaration d\'accessibilité',
                intro: 'Maison Ondine s\'engage à rendre son site accessible conformément au RGAA 4.1.',
                rows: [
                    { label: 'État de conformité', value: 'Partiellement conforme (auto-évaluation, sans audit externe).' },
                    { label: 'Date de l\'évaluation', value: 'Décembre 2026' },
                    { label: 'Contenus non accessibles', value: "Carte interactive de la page Contact : l'adresse et l'accès y sont aussi donnés en texte." },
                    { label: 'Signaler un défaut', value: 'bonjour@maison-ondine.fr · 01 84 22 09 17' },
                    { label: 'Recours', value: 'Défenseur des droits — defenseurdesdroits.fr' },
                ],
            },
        ],
    },
];
