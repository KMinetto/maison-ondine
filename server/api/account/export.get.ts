/*
 * GET /api/account/export — export RGPD : coordonnées, fiche, préférences, rendez-vous, cartes cadeaux.
 * La note privée de l'équipe est incluse : c'est une donnée personnelle du client.
 */
export default defineEventHandler(async (event) => {
    const { customer, db } = await requireCustomer(event);

    const [appointments, giftCards] = await Promise.all([
        db.from('appointments')
            .select('starts_at, ends_at, status, source, price, customer_note, created_at, cancelled_at, service:services(name), staff:staff_members(name)')
            .eq('customer_id', customer.id)
            .order('starts_at'),
        db.from('gift_cards').select('code, amount, balance, expires_on, created_at').eq('customer_id', customer.id),
    ]);
    if (appointments.error || giftCards.error) throw dbError((appointments.error ?? giftCards.error)!.message);

    const { id: _id, user_id: _user, ...profile } = customer;
    setHeader(event, 'content-disposition', 'attachment; filename="maison-ondine-mes-donnees.json"');
    return {
        exportedAt: new Date().toISOString(),
        profile,
        appointments: appointments.data,
        giftCards: giftCards.data,
    };
});
