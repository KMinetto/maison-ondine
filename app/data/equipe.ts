export interface TeamMember {
    id: string
    name: string
    /** Nom complet si différent du prénom affiché */
    fullName?: string
    role: string
    specialties: string
    /** Couleur du membre dans le planning et sur sa carte */
    color: string
    image?: string
    /** Réservable en ligne */
    bookable: boolean
}

export const team: TeamMember[] = [
    { id: 'lea', bookable: true, image: '/images/equipe/lea.webp', name: 'Léa', fullName: 'Léa Vanneau', role: 'Fondatrice · coloriste', specialties: 'Balayage main levée, patines sur mesure, retouches racines.', color: '#1D5B63' },
    { id: 'nour', bookable: true, image: '/images/equipe/nour.webp', name: 'Nour', role: 'Coiffeuse', specialties: 'Coupe Ondine, rituels de soin, soin reconstructeur.', color: '#7A5C3E' },
    { id: 'basile', bookable: true, image: '/images/equipe/basile.webp', name: 'Basile', role: 'Coiffeur', specialties: "Coupe Signature, chignons d'occasion, essais mariage.", color: '#6B4E5E' },
    { id: 'ines', bookable: true, image: '/images/equipe/ines.webp', name: 'Inès', role: 'Coloriste', specialties: 'Couleurs végétales, henné, indigo, patine et gloss.', color: '#5A5148' },
    { id: 'anouk', bookable: false, image: '/images/equipe/anouk.webp', name: 'Anouk', role: 'Accueil & soins', specialties: 'Accueil, shampooing rituel, bain de vapeur.', color: '#3F5A3A' },
    { id: 'malo', bookable: false, image: '/images/equipe/malo.webp', name: 'Malo', role: 'Assistant coloriste', specialties: 'Préparation des couleurs, patines, shampooing.', color: '#8C7A5E' },
];

export const bookableTeam = team.filter((member) => member.bookable);

export function getMember(id: string): TeamMember | undefined {
    return team.find((member) => member.id === id);
}

export const equipePage = {
    overline: "L'équipe",
    title: 'Six paires de mains',
    intro: "Chacune et chacun a sa spécialité, mais tous suivent la même méthode : observer, proposer, soigner. Votre fiche vous suit d'un fauteuil à l'autre.",
    noPreference: {
        title: 'Pas de préférence ?',
        text: "Choisissez « Peu importe » à l'étape 1 : nous vous proposons le premier créneau disponible, avec la personne la plus adaptée à votre geste.",
        cta: 'Prendre rendez-vous',
    },
};
