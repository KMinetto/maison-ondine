/*
 * PATCH /api/admin/customers/:id — fiche coiffure, note privée, consentements, coordonnées.
 * L'e-mail d'un client qui a un compte ne se change pas ici (il est lié à sa connexion).
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const id = requireUuid(getRouterParam(event, 'id'));
    const body = await readBody<Record<string, unknown>>(event);
    if (!id || !body) throw bookingError(400, 'invalid_request');

    const update: Record<string, unknown> = {};
    const text = { firstName: 'first_name', lastName: 'last_name', colorFormula: 'color_formula', hairType: 'hair_type', privateNote: 'private_note' } as const;
    for (const [key, column] of Object.entries(text)) {
        if (typeof body[key] === 'string') update[column] = cleanText(body[key], key === 'privateNote' ? 2000 : 120);
    }
    if (typeof body.phone === 'string') {
        const phone = cleanText(body.phone, 30);
        if (phone && !isPhone(phone)) throw bookingError(400, 'invalid_request');
        update.phone = phone;
    }
    const flags = { smsReminders: 'sms_reminders', emailFollowups: 'email_followups', newsletter: 'newsletter' } as const;
    for (const [key, column] of Object.entries(flags)) {
        if (typeof body[key] === 'boolean') update[column] = body[key];
    }
    if ('usualStaffId' in body) update.usual_staff_id = typeof body.usualStaffId === 'string' && body.usualStaffId ? body.usualStaffId : null;
    if (update.first_name === '') throw bookingError(400, 'invalid_request');
    if (!Object.keys(update).length) throw bookingError(400, 'invalid_request');

    const { data, error } = await db.from('customers').update(update).eq('id', id).select('id').maybeSingle();
    if (error) throw dbError(error.message);
    if (!data) throw bookingError(404, 'not_found');
    return { ok: true };
});
