export interface NavLink {
    label: string
    to: string
}

export const site = {
    name: 'Maison Ondine',
    brand: 'Ondine',
    tagline: 'Maison de coiffure',
    address: {
        street: '14 rue de Saintonge',
        postalCode: '75003',
        city: 'Paris',
        district: 'Paris 3ᵉ',
        metro: 'Métro Filles du Calvaire (ligne 8)',
        entrance: 'Entrée par la cour, porte de gauche.',
    },
    openingHours: [
        { label: 'Mardi — samedi', value: '9h — 19h' },
        { label: 'Dimanche, lundi', value: 'fermé' },
        { label: 'Dernier rendez-vous', value: '18h15' },
    ],
    responseTime: 'Réponse sous 24 h ouvrées.',
    hours: 'Mar — Sam · 9h — 19h',
    phoneHours: 'mar — sam, 9h — 19h',
    phone: { label: '01 84 22 09 17', href: 'tel:+33184220917' },
    email: 'bonjour@maison-ondine.fr',
    instagram: { label: 'Instagram', handle: '@maison.ondine', url: 'https://www.instagram.com/' },
} as const;

export const bookingLink: NavLink = { label: 'Prendre rendez-vous', to: '/reservation' };
export const accountLink: NavLink = { label: 'Espace client', to: '/connexion' };

export const mainNav: NavLink[] = [
    { label: 'Le salon', to: '/salon' },
    { label: 'Prestations', to: '/prestations' },
    { label: "L'équipe", to: '/equipe' },
    { label: 'Contact', to: '/contact' },
];

/** Menu mobile : navigation principale + cartes cadeaux (Mobile-1) */
export const mobileNav: NavLink[] = [
    ...mainNav,
    { label: 'Cartes cadeaux', to: '/cartes-cadeaux' },
];

export const footerNav: { title: string, links: NavLink[] }[] = [
    {
        title: 'Maison',
        links: [
            { label: 'Le salon', to: '/salon' },
            { label: "L'équipe", to: '/equipe' },
            { label: 'Prestations', to: '/prestations' },
        ],
    },
    {
        title: 'Rendez-vous',
        links: [
            { label: 'Réserver en ligne', to: '/reservation' },
            accountLink,
            { label: 'Cartes cadeaux', to: '/cartes-cadeaux' },
        ],
    },
];

export const legalNav: NavLink[] = [
    { label: 'Mentions légales', to: '/mentions-legales' },
    { label: 'CGV', to: '/mentions-legales#cgv' },
    { label: 'Confidentialité', to: '/mentions-legales#confidentialite' },
    { label: 'Cookies', to: '/mentions-legales#cookies' },
    { label: 'Accessibilité', to: '/mentions-legales#accessibilite' },
];

/** Lien d'évitement en tête de chaque page */
export const skipLinkLabel = 'Aller au contenu';
