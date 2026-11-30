/*
 * Règles de réservation (maquette Admin-reglages) et horaires de l'équipe (Admin-equipe).
 * Au lot 4, ces valeurs viendront de la table « réglages » et des horaires des membres.
 */

export const bookingRules = {
    /** Délai conservé entre deux clients */
    bufferMinutes: 30,
    /** Délai minimum avant un rendez-vous */
    minNoticeMinutes: 120,
    /** Réservation ouverte jusqu'à… */
    horizonWeeks: 8,
    /** Pas de la grille de créneaux (15 ou 30 min dans les réglages) */
    slotStepMinutes: 30,
    /** Annulation et déplacement gratuits jusqu'à… */
    freeCancellationHours: 24,
    /** Heure de début la plus tardive */
    lastStart: '18:15',
    /** Séparation matin / après-midi dans l'affichage */
    afternoonFrom: '13:00',
};

export interface WorkSchedule {
    /** Jours travaillés : 0 = dimanche … 6 = samedi */
    days: number[]
    start: string
    end: string
    breakStart: string
    breakEnd: string
}

const TUESDAY_TO_SATURDAY = [2, 3, 4, 5, 6];

export const schedules: Record<string, WorkSchedule> = {
    lea: { days: TUESDAY_TO_SATURDAY, start: '09:00', end: '19:00', breakStart: '13:00', breakEnd: '14:00' },
    nour: { days: TUESDAY_TO_SATURDAY, start: '10:00', end: '18:00', breakStart: '13:00', breakEnd: '14:00' },
    basile: { days: TUESDAY_TO_SATURDAY, start: '12:00', end: '19:00', breakStart: '15:00', breakEnd: '15:30' },
    ines: { days: [3, 4, 5, 6], start: '09:00', end: '17:00', breakStart: '13:00', breakEnd: '14:00' },
};

/** Jours d'ouverture du salon */
export const openingDays = TUESDAY_TO_SATURDAY;

export const ANY_STYLIST = 'any';

export const bookingTexts = {
    steps: ['Prestation', 'Créneau', 'Confirmation'],
    exit: 'Quitter',
    back: 'Retour',
    step1: {
        title: 'Quel geste souhaitez-vous ?',
        stylists: 'Avec quel coiffeur ?',
        anyStylist: 'Peu importe',
        missing: 'Choisissez une prestation pour continuer.',
    },
    step2: {
        title: 'Choisissez votre créneau',
        availabilityOf: (name: string) => `disponibilités de ${name}`,
        availabilityAll: "disponibilités de toute l'équipe",
        morning: 'Matin',
        afternoon: 'Après-midi',
        note: 'Les créneaux barrés sont déjà réservés. Un délai de 30 minutes est conservé entre chaque client.',
        noSlot: 'Aucun créneau ce jour-là. Essayez un autre jour.',
        missing: 'Choisissez un créneau pour continuer.',
        previousWeek: 'Jours précédents',
        nextWeek: 'Jours suivants',
    },
    step3: {
        title: 'Vos coordonnées',
        notes: 'Une précision pour votre coiffeur ?',
        notesPlaceholder: 'Cheveux colorés il y a trois mois, envie de garder la longueur…',
        terms: "J'accepte les conditions d'annulation : gratuite jusqu'à 24 h avant le rendez-vous.",
        termsShort: "J'accepte les conditions d'annulation : gratuite jusqu'à 24 h avant.",
        termsError: "Merci d'accepter les conditions d'annulation.",
        sms: 'Recevoir un rappel par SMS la veille.',
    },
    next: 'Continuer',
    nextFromStep1Mobile: 'Choisir un créneau',
    confirm: 'Confirmer le rendez-vous',
    confirming: 'Confirmation…',
    summary: {
        title: 'Votre rendez-vous',
        prestation: 'Prestation',
        duration: 'Durée',
        stylist: 'Coiffeur',
        date: 'Date',
        time: 'Heure',
        total: 'Total',
        payment: 'Aucun paiement en ligne. Règlement en salon, à la fin du rendez-vous.',
        paymentShort: 'Aucun paiement en ligne',
        assigned: 'attribué au créneau',
        toChoose: '—',
    },
    conflict: {
        title: "Ce créneau vient d'être réservé",
        text: (time: string, service: string) => `Quelqu'un a validé le créneau de ${time} à l'instant. Votre sélection n'a pas été perdue : voici les créneaux les plus proches pour `,
        alert: (label: string) => `${label} n'est plus disponible.`,
        nearby: 'Créneaux proches',
        choose: (time: string) => `Choisir ${time}`,
        calendar: '← Voir tout le calendrier',
        help: "Besoin d'aide ?",
    },
};

export const confirmationTexts = {
    overline: 'Rendez-vous confirmé',
    greeting: (weekday: string) => `À ${weekday},`,
    text: (email: string, sms: boolean) => ({ before: 'Votre rendez-vous est enregistré. Un e-mail de confirmation vient de partir à ', email, after: sms ? ', et un rappel SMS vous sera envoyé la veille.' : '.' }),
    addToCalendar: 'Ajouter au calendrier',
    move: 'Déplacer',
    cancel: 'Annuler',
    account: {
        title: 'Gardez vos rendez-vous à portée de main',
        text: "Créez votre espace en un clic : historique, rappels, reprise d'un geste. Vos informations sont déjà remplies.",
        cta: 'Créer mon espace',
    },
    notFound: {
        title: 'Rendez-vous introuvable',
        text: "Ce lien ne correspond à aucun rendez-vous. Il a peut-être expiré, ou l'adresse est incomplète.",
        cta: 'Prendre rendez-vous',
    },
};

export const manageTexts = {
    overline: 'Gérer mon rendez-vous',
    title: 'Un changement de programme ?',
    free: (days: string, deadline: string) => ({ before: 'Votre rendez-vous est ', strong: days, after: ` : le déplacement et l'annulation sont gratuits jusqu'au ${deadline}.` }),
    late: "Le rendez-vous a lieu dans moins de 24 h : pour le déplacer ou l'annuler, merci de nous appeler au ",
    move: {
        title: 'Déplacer vers un autre créneau',
        withStylist: (name: string, duration: string) => `avec ${name} · ${duration}`,
        newSlot: 'Nouveau créneau :',
        none: 'Choisissez un nouveau créneau.',
        confirm: 'Confirmer le déplacement',
        done: (label: string) => `Rendez-vous déplacé : ${label}. Un e-mail de confirmation vous a été envoyé.`,
    },
    cancel: {
        title: 'Annuler ce rendez-vous',
        text: "Annulation gratuite. Le créneau sera immédiatement proposé à d'autres clients.",
        cta: 'Annuler le rendez-vous',
        dialogTitle: 'Annuler ce rendez-vous ?',
        dialogText: (label: string) => `Votre rendez-vous du ${label} sera annulé. Cette action est définitive.`,
        keep: 'Garder mon rendez-vous',
        confirm: 'Oui, annuler',
    },
    current: 'Rendez-vous actuel',
    cancelled: {
        title: 'Rendez-vous annulé',
        text: (label: string) => `Votre rendez-vous du ${label} est annulé. Un e-mail de confirmation d'annulation vous a été envoyé.`,
        rebook: 'Réserver un nouveau créneau',
        home: "Retour à l'accueil",
        back: '← Retour au site',
    },
};
