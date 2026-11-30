/*
 * PATCH /api/admin/services/:id — modification complète, ou seulement « réservable en ligne » / « archivée ».
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const id = getRouterParam(event, 'id');
    const body = await readBody<Record<string, unknown>>(event);
    if (!id || !body) throw bookingError(400, 'invalid_request');

    // Bascules rapides depuis la liste
    const toggles: Record<string, unknown> = {};
    if (typeof body.bookableOnline === 'boolean' && !('name' in body)) toggles.bookable_online = body.bookableOnline;
    if (typeof body.archived === 'boolean') toggles.archived = body.archived;
    if (Object.keys(toggles).length) {
        must(await db.from('services').update(toggles).eq('id', id));
        return { ok: true };
    }

    const input = parseService(body);
    if (!input) throw bookingError(400, 'invalid_request');
    const { data, error } = await db.from('services').update({
        category_id: input.categoryId,
        name: input.name,
        detail: input.detail,
        duration_minutes: input.duration,
        price: input.price,
        price_from: input.priceFrom,
        bookable_online: input.bookableOnline,
    }).eq('id', id).select('id').maybeSingle();
    if (error) throw dbError(error.message);
    if (!data) throw bookingError(404, 'not_found');
    await setServiceStaff(db, id, input.staffIds);
    return { ok: true };
});
