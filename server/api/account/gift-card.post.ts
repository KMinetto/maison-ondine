/*
 * POST /api/account/gift-card — rattache une carte cadeau au compte à partir de son code.
 * 404 not_found : code inconnu, expiré ou déjà rattaché à un autre compte.
 */
export default defineEventHandler(async (event) => {
    const { customer, db } = await requireCustomer(event);
    const body = await readBody<{ code?: unknown }>(event);
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase().replace(/\s+/g, '') : '';
    if (!/^[A-Z0-9-]{4,32}$/.test(code)) throw bookingError(400, 'invalid_request');

    const { data, error } = await db.from('gift_cards')
        .update({ customer_id: customer.id })
        .eq('code', code)
        .gte('expires_on', parisToday())
        .or(`customer_id.is.null,customer_id.eq.${customer.id}`)
        .select('balance')
        .maybeSingle();
    if (error) throw dbError(error.message);
    if (!data) throw bookingError(404, 'not_found');
    return { ok: true };
});
