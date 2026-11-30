/*
 * Textes des e-mails et SMS transactionnels (maquette Emails-sms.dc.html, sections 22 et 22b).
 * Chaque fonction reçoit un rendez-vous déjà mis en forme (voir server/utils/notifications.ts).
 */

export const salon = {
    name: 'Maison Ondine',
    address: '14 rue de Saintonge, 75003 Paris',
    phone: '01 84 22 09 17',
};

export interface MessageContext {
    firstName: string
    serviceName: string
    staffName: string
    /** « mercredi » */
    weekday: string
    /** « mercredi 9 septembre » */
    weekdayDate: string
    /** « Mercredi 9 septembre 2026 » */
    fullDate: string
    /** « 9 septembre » */
    dayMonth: string
    /** « 14:30 » et « 17:30 » */
    time: string
    endTime: string
    /** SMS : « mer. 9/09 » et « 14h30 » */
    smsDate: string
    smsTime: string
    /** « 180 € », « dès 180 € », ou null : prix non communiqué */
    price: string | null
    /** Rendez-vous dans les 6 prochains jours : « À mercredi », sinon « À bientôt » */
    soon: boolean
    /** Limite d'annulation gratuite, ou null si dépassée */
    freeUntil: { weekdayDate: string, time: string, today: boolean } | null
    manageUrl: string
    calendarUrl: string
    bookUrl: string
    /** Lien court des SMS, sans « https:// » */
    shortUrl: string
    siteHost: string
}

const greeting = (prefix: string, firstName: string) => (firstName ? `${prefix}, ${firstName}.` : `${prefix}.`);

export const emailTexts = {
    confirmation: (c: MessageContext) => ({
        subject: `Votre rendez-vous du ${c.weekdayDate} est confirmé`,
        preview: `${c.serviceName} avec ${c.staffName}, ${c.time} — ${salon.address.split(',')[0]}.`,
        overline: 'Rendez-vous confirmé',
        title: greeting(c.soon ? `À ${c.weekday}` : 'À bientôt', c.firstName),
        intro: "Votre rendez-vous est enregistré. Nous prenons le temps du diagnostic : merci d'arriver cinq minutes avant l'heure.",
    }),
    moved: (c: MessageContext) => ({
        subject: `Votre rendez-vous est déplacé au ${c.weekdayDate}`,
        preview: `${c.serviceName} avec ${c.staffName}, ${c.time} — ${salon.address.split(',')[0]}.`,
        overline: 'Rendez-vous déplacé',
        title: greeting(c.soon ? `À ${c.weekday}` : 'À bientôt', c.firstName),
        intro: "Votre rendez-vous a bien été déplacé. Voici le nouveau récapitulatif : merci d'arriver cinq minutes avant l'heure.",
    }),
    rows: (c: MessageContext) => [
        ['Prestation', c.serviceName],
        ['Coiffeur', c.staffName],
        ['Date', c.fullDate],
        ['Heure', `${c.time} — ${c.endTime}`],
        ...(c.price ? [['Montant', `${c.price}, à régler en salon`]] : []),
    ] as [string, string][],
    changeNote: (c: MessageContext) => (c.freeUntil
        ? `Déplacement et annulation gratuits jusqu'au ${c.freeUntil.weekdayDate} à ${c.freeUntil.time}.`
        : `Un changement ? Appelez-nous au ${salon.phone}.`),

    reminder: (c: MessageContext) => ({
        subject: `Demain, ${c.time} — votre rendez-vous chez Ondine`,
        preview: 'Un dernier mot avant demain.',
        overline: 'Rappel',
        title: greeting('À demain', c.firstName),
        when: `Demain, ${c.weekdayDate} · ${c.time} · avec ${c.staffName}`,
        intro: 'Venez les cheveux non lavés depuis la veille si possible : le shampooing rituel fait partie du geste.',
        note: c.freeUntil
            ? `Un imprévu ? Vous pouvez encore annuler gratuitement jusqu'à ${c.freeUntil.today ? "aujourd'hui" : `${c.freeUntil.weekdayDate},`} ${c.freeUntil.time}.`
            : `Un imprévu ? Appelez-nous au ${salon.phone}.`,
    }),

    cancellation: (c: MessageContext) => ({
        subject: `Votre rendez-vous du ${c.dayMonth} est annulé`,
        preview: 'Nous espérons vous revoir bientôt.',
        overline: 'Annulation',
        title: 'Rendez-vous annulé',
        intro: `Votre rendez-vous du ${c.weekdayDate} à ${c.time} (${c.serviceName}, avec ${c.staffName}) est annulé. Aucun frais n'est appliqué.`,
        action: 'Réserver un nouveau créneau',
        note: 'Une question ? Répondez simplement à cet e-mail.',
    }),
};

export const smsTexts = {
    confirmation: (c: MessageContext) =>
        `Maison Ondine : rendez-vous confirmé le ${c.smsDate} à ${c.smsTime} avec ${c.staffName}. À bientôt ! Gérer : ${c.shortUrl}`,
    reminder: (c: MessageContext) =>
        `Maison Ondine : rappel de votre rendez-vous demain ${c.smsDate} à ${c.smsTime} (${c.serviceName}, ${c.staffName}). Déplacer ou annuler : ${c.shortUrl}`,
    cancellation: (c: MessageContext) =>
        `Maison Ondine : votre rendez-vous du ${c.smsDate} à ${c.smsTime} est annulé. Reprendre rendez-vous : ${c.siteHost}`,
};

/* ── E-mails de Supabase Auth (gabarit notice.mjml, collés dans le tableau de bord) ── */

export const authTexts = {
    'magic-link': {
        subject: 'Votre lien de connexion — Maison Ondine',
        preview: 'Un clic pour retrouver votre espace.',
        overline: 'Connexion',
        title: 'Votre lien de connexion',
        intro: "Cliquez sur le bouton ci-dessous pour vous connecter à votre espace Maison Ondine. Ce lien est valable une heure et ne sert qu'une fois.",
        action: 'Me connecter',
        note: "Vous n'avez rien demandé ? Ignorez simplement cet e-mail.",
    },
    confirm: {
        subject: 'Confirmez votre adresse — Maison Ondine',
        preview: 'Une dernière étape pour activer votre espace.',
        overline: 'Bienvenue',
        title: 'Confirmez votre adresse',
        intro: 'Votre espace Maison Ondine est presque prêt : confirmez votre adresse e-mail pour retrouver vos rendez-vous et gérer vos rappels.',
        action: 'Confirmer mon adresse',
        note: "Vous n'avez pas créé de compte ? Ignorez simplement cet e-mail.",
    },
    recovery: {
        subject: 'Nouveau mot de passe — Maison Ondine',
        preview: 'Choisissez un nouveau mot de passe.',
        overline: 'Mot de passe',
        title: 'Nouveau mot de passe',
        intro: 'Vous avez demandé à changer votre mot de passe. Cliquez sur le bouton ci-dessous pour en choisir un nouveau. Ce lien est valable une heure.',
        action: 'Choisir un mot de passe',
        note: "Vous n'avez rien demandé ? Votre mot de passe actuel reste valable.",
    },
    'email-change': {
        subject: 'Confirmez votre nouvelle adresse — Maison Ondine',
        preview: "Confirmez le changement d'adresse e-mail.",
        overline: 'Adresse e-mail',
        title: 'Confirmez votre nouvelle adresse',
        intro: 'Vous avez demandé à recevoir nos messages à cette adresse. Cliquez sur le bouton ci-dessous pour confirmer le changement.',
        action: 'Confirmer la nouvelle adresse',
        note: "Vous n'avez rien demandé ? Ignorez cet e-mail : votre adresse ne changera pas.",
    },
};
