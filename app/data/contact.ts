export const contactPage = {
    overline: 'Contact',
    title: 'Venez nous trouver, ou écrivez-nous',
    intro: 'Pour réserver, le plus simple reste le tunnel en ligne. Pour une question, un devis mariage ou un rendez-vous à déplacer, nous sommes là.',
    map: {
        /* 14 rue de Saintonge, Paris 3ᵉ */
        center: [2.3637, 48.8626] as [number, number],
        zoom: 16,
        style: 'https://tiles.openfreemap.org/styles/positron',
        provider: 'OpenFreeMap',
    },
};

export const contactSubjects = [
    { value: 'prestation', label: 'Une question sur une prestation' },
    { value: 'mariage', label: 'Devis mariage ou cérémonie' },
    { value: 'rendez-vous', label: 'Un rendez-vous existant' },
    { value: 'autre', label: 'Autre demande' },
];

export const contactErrors = {
    name: 'Indiquez votre prénom et votre nom.',
    phone: 'Numéro incomplet : 10 chiffres attendus.',
    emailMissing: 'Indiquez votre adresse e-mail.',
    email: "Adresse e-mail invalide — il manque l'extension (.fr, .com…).",
    message: 'Écrivez-nous quelques mots.',
    consent: "Merci d'accepter l'utilisation de vos informations pour que nous puissions répondre.",
    server: "Le message n'est pas parti. Réessayez dans un instant, ou appelez-nous au 01 84 22 09 17.",
};

export const faq = [
    {
        question: 'Puis-je annuler ou déplacer mon rendez-vous ?',
        answer: "Oui, gratuitement jusqu'à 24 h avant le rendez-vous, depuis le lien de votre e-mail de confirmation ou votre espace client. Passé ce délai, merci de nous appeler.",
    },
    {
        question: 'Comment se passe le paiement ?',
        answer: 'Aucun paiement en ligne pour un rendez-vous : le règlement se fait en salon, à la fin de la prestation, par carte, espèces ou carte cadeau.',
    },
    {
        question: "Que se passe-t-il si j'ai du retard ?",
        answer: 'Prévenez-nous par téléphone. Au-delà de quinze minutes, nous adaptons le geste ou proposons un nouveau créneau, afin de ne pas décaler les clients suivants.',
    },
    {
        question: 'Le devis couleur est-il ferme ?',
        answer: 'Les tarifs varient avec la longueur et la densité. Le devis est confirmé en salon, après le diagnostic et avant tout geste.',
    },
];
