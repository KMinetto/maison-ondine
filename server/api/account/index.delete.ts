/*
 * DELETE /api/account — suppression du compte.
 * Rendez-vous à venir annulés ; fiche anonymisée (les rendez-vous passés restent dans la
 * comptabilité du salon sans données personnelles) ; compte Supabase Auth supprimé.
 */
export default defineEventHandler(async (event) => {
    const { user, customer, db } = await requireCustomer(event);
    const now = new Date().toISOString();

    const cancel = await db.from('appointments')
        .update({ status: 'cancelled', cancelled_at: now })
        .eq('customer_id', customer.id)
        .in('status', ['pending', 'confirmed'])
        .gt('starts_at', now)
        .select('id');
    if (cancel.error) throw dbError(cancel.error.message);
    // Messages préparés avant l'anonymisation de la fiche
    for (const { id } of cancel.data as { id: string }[]) await notifyAppointment(event, id, 'cancellation');

    const anonymize = await db.from('customers').update({
        user_id: null,
        email: `supprime-${customer.id}@invalid`,
        first_name: 'Compte',
        last_name: 'supprimé',
        phone: '',
        sms_reminders: false,
        usual_staff_id: null,
        color_formula: '',
        hair_type: '',
        private_note: '',
        preferred_staff_id: null,
        email_confirmations: false,
        email_followups: false,
        newsletter: false,
        deleted_at: now,
    }).eq('id', customer.id);
    if (anonymize.error) throw dbError(anonymize.error.message);

    await db.from('appointments').update({ customer_note: '' }).eq('customer_id', customer.id);
    await db.from('gift_cards').update({ customer_id: null }).eq('customer_id', customer.id);

    const removal = await db.auth.admin.deleteUser(user.sub);
    if (removal.error) throw dbError(removal.error.message);
    return { ok: true };
});
