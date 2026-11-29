/*
 * Pages légales (maquette 23). Les valeurs entre crochets sont à compléter :
 * elles s'affichent comme des étiquettes « à compléter ».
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
    notice: "Projet de démonstration : les champs entre crochets sont à compléter et l'ensemble des textes est à faire valider avant une mise en ligne réelle.",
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
                    { label: 'Dénomination', value: '[raison sociale]' },
                    { label: 'Forme & capital', value: '[SAS / SARL / EI — capital]' },
                    { label: 'SIRET', value: '[14 chiffres]' },
                    { label: 'Siège', value: '14 rue de Saintonge, 75003 Paris' },
                    { label: 'Directeur de la publication', value: '[nom]' },
                    { label: 'Contact', value: 'bonjour@maison-ondine.fr · 01 84 22 09 17' },
                ],
            },
            {
                title: 'Hébergeur',
                rows: [
                    { label: 'Dénomination', value: 'Vercel Inc.' },
                    { label: 'Adresse', value: '[adresse de l\'hébergeur — à vérifier sur vercel.com/legal]' },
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
                    { label: 'Absence', value: '[règle en cas d\'absence — à définir]' },
                ],
            },
            {
                title: 'Médiation de la consommation',
                rows: [
                    { label: 'Médiateur', value: '[coordonnées du médiateur de la consommation]' },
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
                    { label: 'Responsable', value: '[identité du responsable de traitement]' },
                    { label: 'Finalités', value: 'Gestion des rendez-vous, rappels, relation client, cartes cadeaux.' },
                    { label: 'Durée', value: '[durée de conservation par finalité]' },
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
                    { label: 'État de conformité', value: 'Partiellement conforme — [audit à réaliser]' },
                    { label: 'Date de l\'audit', value: '[date]' },
                    { label: 'Contenus non accessibles', value: '[liste issue de l\'audit]' },
                    { label: 'Signaler un défaut', value: 'bonjour@maison-ondine.fr · 01 84 22 09 17' },
                    { label: 'Recours', value: 'Défenseur des droits — defenseurdesdroits.fr' },
                ],
            },
        ],
    },
];
