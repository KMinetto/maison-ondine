export interface Feature {
    number: string,
    title: string,
    text: string
};

export interface FeaturedService {
    id: string,
    to: string,
    image: string,
    alt: string,
    category: string,
    name: string,
    description: string,
    /** minutes */
    duration: number,
    price: number
};

export const features: Feature[] = [
    { number: "I", title: "Sur rendez-vous", text: "Dix places, trente minutes entre chaque client. Jamais d'attente en salon." },
    { number: "II", title: "Diagnostic inclus", text: "Vingt minutes d'observation avant tout geste – matière, cuir chevelu, historique." },
    { number: "III", title: "Couleurs végétales", text: "Henné, indigo et plantes tinctoriales, formulés en atelier chaque semaine." }
];

export const cards: FeaturedService[] = [
    {
        id: "balayage-lumiere",
        to: "/prestations#balayage-lumiere",
        image: "/images/cards/balayage.webp",
        alt: "Image d'une mise en place d'une couleur",
        category: "Couleur",
        name: "Balayage Lumière",
        description: "Éclaircissement main levée et patine composée devant vous.",
        duration: 180,
        price: 180
    },
    {
        id: "rituel-ondine",
        to: "/prestations#rituel-ondine",
        image: "/images/cards/soin.webp",
        alt: "Image d'un soin",
        category: "Soin",
        name: "Rituel Ondine",
        description: "Vapeur, masque botanique et massage crânien de quinze minutes.",
        duration: 60,
        price: 65
    },
    {
        id: "coupe-ondine",
        to: "/prestations#coupe-ondine",
        image: "/images/cards/coupe.webp",
        alt: "Image d'une coupe de cheveux",
        category: "Coupe",
        name: "Coupe Ondine",
        description: "Diagnostic, shampooing rituel, coupe aux ciseaux et coiffage.",
        duration: 75,
        price: 75
    }
];
