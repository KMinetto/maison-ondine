/* Données de démonstration de la page /styleguide (non publiée dans le sitemap). */

export interface Swatch {
    name: string
    token: string
    hex: string
    use: string
}

export const palette: Swatch[] = [
    { name: 'Ivoire', token: '--ivoire', hex: '#FBF7F1', use: 'fond principal' },
    { name: 'Sable', token: '--sable', hex: '#F4EDE3', use: 'sections, panneaux' },
    { name: 'Lin', token: '--lin', hex: '#E2D9CC', use: 'filets, bordures' },
    { name: 'Grès', token: '--gres', hex: '#6B6054', use: 'texte secondaire' },
    { name: 'Encre', token: '--encre', hex: '#241F1B', use: 'texte, footer, admin' },
    { name: 'Ondine', token: '--ondine', hex: '#1D5B63', use: 'accent, actions' },
    { name: 'Ondine clair', token: '--ondine-clair', hex: '#EAF1F0', use: 'états sélectionnés' },
];

export const extraPalette: Swatch[] = [
    { name: 'Papier', token: '--papier', hex: '#FFFDF9', use: 'cartes, champs' },
    { name: 'Encre douce', token: '--encre-douce', hex: '#4A4238', use: 'texte courant secondaire' },
    { name: 'Ondine foncé', token: '--ondine-fonce', hex: '#12414A', use: 'survol' },
    { name: 'Terre cuite', token: '--terre-cuite', hex: '#9A3B2E', use: 'erreur, destructif' },
    { name: 'Grès décor', token: '--gres-deco', hex: '#8C8074', use: 'décor ≥ 24 px' },
    { name: 'Lin clair', token: '--lin-clair', hex: '#E7DFD3', use: 'filets internes' },
    { name: 'Désactivé', token: '--desactive', hex: '#C4BAAD', use: 'créneaux pris' },
];

export const subjects = [
    { value: 'prestation', label: 'Une question sur une prestation' },
    { value: 'mariage', label: 'Devis mariage ou cérémonie' },
    { value: 'rendez-vous', label: 'Un rendez-vous existant' },
    { value: 'autre', label: 'Autre demande' },
];

export const slots = [
    { time: '9:00', taken: false },
    { time: '9:30', taken: false },
    { time: '10:00', taken: true },
    { time: '14:30', taken: false },
    { time: '15:45', taken: false },
    { time: '16:30', taken: true },
];
