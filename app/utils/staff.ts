/*
 * Teintes d'un membre de l'équipe dans le planning, dérivées de sa couleur (réglée dans Admin-equipe) :
 * fond très clair, filet à gauche, texte foncé (maquette 06 : #E4EEEE / #1D5B63 / #123C42).
 */
export function staffTint(color: string) {
    return {
        background: `color-mix(in srgb, ${color} 12%, #fbf7f1)`,
        borderLeft: `2px solid ${color}`,
        color: `color-mix(in srgb, ${color} 62%, #000)`,
    };
}

/** Puce de filtre teintée */
export function staffChip(color: string) {
    return {
        background: `color-mix(in srgb, ${color} 12%, #fbf7f1)`,
        color: `color-mix(in srgb, ${color} 62%, #000)`,
    };
}

/** Initiales « Camille Réault » → « CR » */
export function initialsOf(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
}
