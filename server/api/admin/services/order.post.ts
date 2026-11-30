/*
 * POST /api/admin/services/order — ordre d'affichage d'une catégorie : { ids: [...] }.
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const body = await readBody<{ ids?: unknown }>(event);
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === 'string') : [];
    if (!ids.length) throw bookingError(400, 'invalid_request');
    await Promise.all(ids.map(async (id, index) => must(await db.from('services').update({ position: index + 1 }).eq('id', id))));
    return { ok: true };
});
