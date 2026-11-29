export interface GalleryPhoto {
    label: string
    image?: string
    alt: string
}

export const salonPage = {
    hero: {
        overline: 'Le salon — 14 rue de Saintonge, Paris 3ᵉ',
        title: 'Un ancien atelier de',
        titleAccent: 'passementerie',
        text: "Maison Ondine occupe depuis 2019 les murs d'un atelier de passementerie. Nous avons gardé la hauteur sous plafond, les carreaux anciens et la lumière du nord — et ajouté dix fauteuils, un bain de vapeur et beaucoup de calme.",
        image: '/images/salon/facade.webp' as string | undefined,
        imageLabel: 'photo salon — vertical 3:4',
        alt: "Cour et porte de l'atelier de la rue de Saintonge",
    },
    stats: [
        { value: '2019', label: 'ouverture de la maison, rue de Saintonge' },
        { value: '10', label: 'fauteuils, sur rendez-vous uniquement' },
        { value: '6', label: 'paires de mains, du diagnostic au coiffage' },
        { value: '30 min', label: 'entre chaque client, pour aérer et ranger' },
    ],
    gallery: {
        overline: 'Dans la maison',
        title: 'Lumière du nord, carreaux anciens',
        text: 'Chaque poste dispose de sa fenêtre. Le bain de vapeur est au fond, côté cour.',
        photos: [
            { label: 'photo — salle de coupe 4:3', image: '/images/salon/salle-de-coupe.webp', alt: 'La salle de coupe et ses fenêtres' },
            { label: 'photo — bain de vapeur', image: '/images/salon/bain-de-vapeur.webp', alt: 'Le bain de vapeur, côté cour' },
            { label: 'photo — atelier couleur', image: '/images/salon/atelier-couleur.webp', alt: "L'atelier couleur" },
            { label: 'photo — détail carreaux', image: '/images/salon/carreaux.webp', alt: 'Détail des carreaux de ciment anciens' },
            { label: 'photo — accueil', image: '/images/salon/accueil.webp', alt: "Le comptoir d'accueil" },
        ] as GalleryPhoto[],
    },
    method: {
        overline: 'La méthode',
        title: 'Trois temps, dans cet ordre',
        steps: [
            { number: 'I', title: 'Observer', text: 'Vingt minutes de diagnostic avant tout geste : matière, cuir chevelu, historique de couleur.' },
            { number: 'II', title: 'Proposer', text: 'Le geste est expliqué, jamais imposé. Pour la couleur, le devis est confirmé en salon avant de commencer.' },
            { number: 'III', title: 'Soigner', text: "Chaque rendez-vous se termine par un rituel de soin et des conseils d'entretien écrits." },
        ],
    },
    colors: {
        overline: 'Couleurs végétales',
        title: 'Formulées en atelier, composées devant vous',
        text: 'Henné, indigo et plantes tinctoriales, sans ammoniaque. La patine du balayage est préparée à votre fauteuil : vous voyez ce qui vous est appliqué.',
        points: [
            'Sans ammoniaque, sans résorcine',
            'Nuancier tinctorial mis à jour chaque saison',
            'Essai gratuit de la patine sur une mèche',
        ],
        image: '/images/salon/preparation-couleurs.webp' as string | undefined,
        imageLabel: 'photo — préparation des couleurs 4:5',
        alt: 'Préparation d’une patine végétale dans un bol',
    },
};
