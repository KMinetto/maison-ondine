export type GiftCardType = 'montant' | 'geste';
export type GiftDelivery = 'email' | 'impression' | 'salon';

export const giftCardPage = {
    overline: 'Cartes cadeaux',
    title: 'Offrir un moment de calme',
    intro: 'Un montant libre ou un geste précis, envoyé par e-mail ou remis en salon. Utilisable sur toutes les prestations de la maison.',
    types: [
        { value: 'montant' as GiftCardType, title: 'Montant libre', text: 'Utilisable sur toutes les prestations' },
        { value: 'geste' as GiftCardType, title: 'Un geste précis', text: 'Rituel Ondine, balayage, coupe…' },
    ],
    amounts: [30, 50, 75, 100, 150],
    customAmount: { min: 20, max: 500 },
    defaultAmount: 75,
    messageMaxLength: 200,
    deliveries: [
        { value: 'email' as GiftDelivery, title: 'Par e-mail', text: 'PDF, envoyé à la date choisie', summary: 'Livraison par e-mail' },
        { value: 'impression' as GiftDelivery, title: 'À imprimer', text: 'PDF immédiat', summary: 'PDF à imprimer' },
        { value: 'salon' as GiftDelivery, title: 'Retrait en salon', text: 'Carte papier, sous 48 h', summary: 'Retrait en salon' },
    ],
    sendDates: [
        { value: 'now', label: 'Immédiatement' },
        { value: 'date', label: 'Choisir une date…' },
    ],
    validity: 'Valable 12 mois',
    defaultMessage: (recipient: string) => `Pour ${recipient || '…'}, un moment de calme.`,
    payment: {
        cta: 'Continuer vers le paiement',
        unavailable: 'Paiement en ligne bientôt disponible — achat possible en salon.',
        terms: "Carte non remboursable, valable 12 mois à compter de l'achat.",
    },
    steps: [
        { number: 'I', title: 'Vous composez la carte', text: "Montant, message, date d'envoi : l'aperçu se met à jour en direct." },
        { number: 'II', title: 'Le bénéficiaire la reçoit', text: 'Par e-mail, avec un code unique, ou en main propre au salon.' },
        { number: 'III', title: "Elle s'utilise à la réservation", text: "Le code se saisit à l'étape 3 du tunnel, ou se présente en salon. Le solde reste visible dans l'espace client." },
    ],
};
