import { getPrestation } from './prestations';

export interface Feature {
    number: string
    title: string
    text: string
}

export interface FeaturedService {
    id: string
    to: string
    name: string
    /** minutes */
    duration: number
    price: number | null
    category: string
    description: string
    image: string
    alt: string
}

export const hero = {
    overline: 'Paris 3ᵉ — rue de Saintonge',
    overlineShort: 'Paris 3ᵉ',
    titleLines: ['Le calme,', 'puis le'],
    titleAccent: 'geste juste.',
    text: "Une maison de coiffure de dix places, où l'on prend le temps du diagnostic avant la coupe. Couleurs végétales, balayages main levée, rituels de soin.",
    textShort: 'Maison de coiffure de dix places. Diagnostic, couleur végétale, balayage main levée.',
    image: '/images/hero/salon.webp',
    alt: 'Intérieur du salon Ondine : miroirs ronds, suspensions et fauteuils',
};

export const features: Feature[] = [
    { number: 'I', title: 'Sur rendez-vous', text: "Dix places, trente minutes entre chaque client. Jamais d'attente en salon." },
    { number: 'II', title: 'Diagnostic inclus', text: "Vingt minutes d'observation avant tout geste — matière, cuir chevelu, historique." },
    { number: 'III', title: 'Couleurs végétales', text: 'Henné, indigo et plantes tinctoriales, formulés en atelier chaque semaine.' },
];

/* Les durées et prix viennent de la carte des prestations. */
const featuredExtras = [
    { id: 'balayage-lumiere', category: 'Couleur', description: 'Éclaircissement main levée et patine composée devant vous.', image: '/images/cards/balayage.webp', alt: "Mise en place d'un balayage" },
    { id: 'rituel-ondine', category: 'Soin', description: 'Vapeur, masque botanique et massage crânien de quinze minutes.', image: '/images/cards/soin.webp', alt: "Soin au bac à shampooing" },
    { id: 'coupe-ondine', category: 'Coupe', description: 'Diagnostic, shampooing rituel, coupe aux ciseaux et coiffage.', image: '/images/cards/coupe.webp', alt: 'Coupe aux ciseaux' },
];

export const featuredServices: FeaturedService[] = featuredExtras.map((extra) => {
    const { name, duration, price } = getPrestation(extra.id);
    return { ...extra, name, duration, price, to: `/prestations#${extra.id}` };
});

export const house = {
    overline: 'La maison',
    title: 'Un atelier, six paires de mains, aucune précipitation',
    text: "Maison Ondine est née en 2019 dans un ancien atelier de passementerie. Nous travaillons sur rendez-vous uniquement, avec un créneau de trente minutes entre chaque client — le temps de ranger, d'aérer, et de vous accueillir sans file d'attente.",
    quote: "« On ne coupe jamais avant d'avoir compris la matière. »",
    author: 'Léa Vanneau — fondatrice',
    image: '/images/team/team.webp',
    alt: "L'équipe de coiffeurs de la maison Ondine",
};

export const bookingBand = {
    overline: 'Réservation en ligne',
    title: "Choisissez votre geste, votre coiffeur et votre créneau en moins d'une minute.",
    titleShort: "Réservez en moins d'une minute.",
    cta: 'Prendre rendez-vous',
    ctaShort: 'Voir les disponibilités',
};
