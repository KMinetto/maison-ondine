export interface Prestation {
    id: string
    name: string
    detail: string
    duration: number
    price: number | null
};

export interface PrestationCategory {
    id: string
    title: string,
    note: string,
    items: Prestation[]
};

export const categories: PrestationCategory[] = [
    {
        id: 'coupe',
        title: 'Coupe & coiffage',
        note: 'diagnostic et shampooing rituel inclus',
        items: [
            {
                id: 'coupe-ondine',
                name: 'Coupe Ondine',
                detail: 'Femme — diagnostic, coupe aux ciseaux, coiffage',
                duration: 75,
                price: 75
            },
            {
                id: 'coupe-signature',
                name: 'Coupe Signature',
                detail: 'Homme — ciseaux, contours à la tondeuse',
                duration: 45,
                price: 45
            },
            {
                id: 'coiffage-brushing',
                name: 'Coiffage & Brushing',
                detail: 'Mise en forme, boucles ou lisse',
                duration: 40,
                price: 38
            },
            {
                id: 'frange',
                name: 'Frange',
                detail: 'Retouche entre deux rendez-vous',
                duration: 15,
                price: 15
            },
        ]
    },
    {
        id: 'couleur',
        title: 'Couleur & balayage',
        note: 'tarifs selon la longueur, devis confirmé en salon',
        items: [
            {
                id: 'balayage-lumiere',
                name: 'Balayage Lumière',
                detail: 'Main levée, patine sur mesure',
                duration: 180,
                price: 180
            },
            {
                id: 'couleur-vegetale',
                name: 'Couleur Végétale',
                detail: 'Henné, indigo, plantes tinctoriales',
                duration: 120,
                price: 110
            },
            {
                id: 'retouche-racines',
                name: 'Retouche racines',
                detail: 'Couleur d\'entretien, patine incluse',
                duration: 90,
                price: 70
            },
            {
                id: 'patine-gloss',
                name: 'Patine & Gloss',
                detail: 'Ravive le reflet et referme la fibre',
                duration: 45,
                price: 55
            },
        ]
    },
    {
        id: 'soins',
        title: 'Soins & occasions',
        note: 'sur rendez-vous, essai possible en amont',
        items: [
            {
                id: 'rituel-ondine',
                name: 'Rituel Ondine',
                detail: 'Vapeur, masque botanique, massage crânien',
                duration: 60,
                price: 65
            },
            {
                id: 'soin-reconstructeur',
                name: 'Soin reconstructeur',
                detail: 'Fibre abîmée ou décolorée',
                duration: 45,
                price: 48
            },
            {
                id: 'chignon-occasion',
                name: 'Chignon d\'occasion',
                detail: 'Mariage, cérémonie — essai à 60 €',
                duration: 60,
                price: 95
            },
            {
                id: 'diagnostic-cuir-chevelu',
                name: 'Diagnostic du cuir chevelu',
                detail: 'Sans engagement, en salon',
                duration: 20,
                price: null
            },
        ]
    }
];

export const allPrestations: Prestation[] = categories.flatMap((category) => category.items);

export function getPrestation(id: string): Prestation {
    const prestation = allPrestations.find((item) => item.id === id);
    if (!prestation) throw new Error(`Prestation inconnue : ${id}`);
    return prestation;
}

export const prestationsPage = {
    overline: 'Carte des prestations',
    title: 'Nos gestes',
    intro: 'Les durées indiquées incluent le diagnostic et le shampooing rituel. Les tarifs couleur varient selon la longueur — le devis est confirmé en salon avant le geste.',
    introShort: 'Durées avec diagnostic et shampooing rituel. Devis couleur confirmé en salon.',
    help: {
        title: 'Vous hésitez sur le geste ?',
        text: 'Le diagnostic du cuir chevelu est offert, sans engagement — 20 minutes en salon.',
        textShort: 'Diagnostic du cuir chevelu offert, 20 minutes en salon.',
        cta: 'Réserver un diagnostic',
        prestation: 'diagnostic-cuir-chevelu',
    },
};
