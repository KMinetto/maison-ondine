/*
 * Textes de l'administration (maquettes Admin-* et section 06 de Accueil-et-systeme).
 */
import type { StaffRole } from '#shared/types/admin';

export const adminNav: { label: string, to: string, roles: StaffRole[] }[] = [
    { label: 'Planning', to: '/admin', roles: ['owner', 'staff'] },
    { label: 'Réservations', to: '/admin/reservations', roles: ['owner', 'staff'] },
    { label: 'Clients', to: '/admin/clients', roles: ['owner'] },
    { label: 'Prestations', to: '/admin/prestations', roles: ['owner'] },
    { label: 'Équipe', to: '/admin/equipe', roles: ['owner'] },
    { label: 'Réglages', to: '/admin/reglages', roles: ['owner'] },
];

export const adminTexts = {
    brand: 'Administration',
    nav: 'Administration',
    team: 'Équipe présente',
    off: 'repos',
    backToSite: 'Voir le site',
    account: 'Mon espace',
    logout: 'Déconnexion',
    newAppointment: '+ Nouveau rendez-vous',
    filter: 'Filtrer',
    close: 'Fermer',
    error: 'Une erreur est survenue. Réessayez dans un instant.',
    saved: 'Modifications enregistrées.',
    unsaved: 'Modifications non enregistrées',
    previous: '← Précédent',
    next: 'Suivant →',
    range: (from: number, to: number, total: number) => `${from} – ${to} sur ${total}`,
    results: (count: number) => `${count} résultat${count > 1 ? 's' : ''}`,
};

export const statusLabels = {
    pending: { label: 'En attente', tone: 'ocre' },
    confirmed: { label: 'Confirmé', tone: 'ondine' },
    completed: { label: 'Terminé', tone: 'neutre' },
    cancelled: { label: 'Annulé', tone: 'prune' },
    no_show: { label: 'Absent·e', tone: 'prune' },
} as const;

export const planningTexts = {
    week: (from: string, to: string) => `Semaine du ${from} au ${to}`,
    today: "Aujourd'hui",
    views: { day: 'Jour', week: 'Semaine' },
    previous: 'Période précédente',
    next: 'Période suivante',
    allTeam: "Toute l'équipe",
    colorOnly: 'Couleur uniquement',
    colorCategory: 'couleur',
    closed: 'Salon fermé',
    pause: 'Pause',
    off: 'Repos',
    kpis: {
        count: 'Rendez-vous cette semaine',
        countDay: 'Rendez-vous ce jour',
        countNote: (delta: number) => `${delta >= 0 ? '+' : ''}${delta} vs. sem. passée`,
        fill: 'Taux de remplissage',
        fillNote: 'objectif 80 %',
        revenue: 'Chiffre prévisionnel',
        revenueNote: (ticket: string) => `ticket moyen ${ticket}`,
        cancellations: 'Annulations',
        cancellationsNote: (late: number) => `dont ${late} < 24 h`,
    },
    empty: 'Aucun rendez-vous sur cette période.',
};

export const reservationTexts = {
    title: 'Réservations',
    subtitle: (period: string, count: number) => `${period} · ${count} rendez-vous à venir`,
    search: 'Client, prestation…',
    tabs: { upcoming: 'À venir', pending: 'En attente', completed: 'Terminées', cancelled: 'Annulées' },
    periods: { week: 'Cette semaine', month: 'Ce mois-ci', all: 'Toutes les dates' },
    allStaff: 'Tous les coiffeurs',
    allServices: 'Toutes les prestations',
    columns: { date: 'Date & heure', customer: 'Client', service: 'Prestation', staff: 'Coiffeur', status: 'Statut', amount: 'Montant' },
    empty: 'Aucune réservation ne correspond à ces filtres.',
    hint: 'Sélectionnez une réservation pour afficher son détail.',
    period: 'Période',
};

export const appointmentPanelTexts = {
    overline: 'Rendez-vous',
    service: 'Prestation',
    duration: 'Durée',
    staff: 'Coiffeur',
    booked: 'Réservé le',
    online: 'en ligne',
    salon: 'au salon',
    amount: 'Montant',
    inSalon: 'en salon',
    customerNote: 'Précision du client',
    internalNote: 'Note interne',
    internalPlaceholder: "Visible de l'équipe uniquement",
    noteSaved: 'Note enregistrée.',
    move: 'Déplacer',
    noShow: 'Marquer absent·e',
    cancel: 'Annuler',
    complete: 'Marquer terminé',
    restore: 'Rétablir',
    customer: 'Voir la fiche client →',
    cancelConfirm: (name: string) => `Annuler le rendez-vous de ${name} ? Le créneau sera libéré.`,
    noShowConfirm: (name: string) => `Marquer ${name} absent·e à ce rendez-vous ?`,
};

export const appointmentFormTexts = {
    createTitle: 'Nouveau rendez-vous',
    moveTitle: 'Déplacer le rendez-vous',
    customer: 'Client',
    search: 'Rechercher un client (nom, e-mail, téléphone)',
    newCustomer: 'Nouveau client',
    existingCustomer: 'Client existant',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone',
    service: 'Prestation',
    staff: 'Coiffeur',
    day: 'Jour',
    time: 'Heure',
    note: 'Note interne',
    submitCreate: 'Enregistrer le rendez-vous',
    submitMove: 'Déplacer',
    cancel: 'Annuler',
    noMatch: 'Aucun client trouvé.',
    errors: {
        customer: 'Choisissez un client ou saisissez ses coordonnées.',
        fields: 'Complétez la prestation, le coiffeur, le jour et l’heure.',
        taken: 'Ce coiffeur a déjà un rendez-vous sur ce créneau (battement compris).',
        invalid: 'Vérifiez les informations saisies.',
    },
    hint: 'Le planning du salon n’est pas soumis au délai minimum de réservation.',
};
