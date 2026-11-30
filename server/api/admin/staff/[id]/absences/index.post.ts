/*
 * POST /api/admin/staff/:id/absences — congés ou absence (dates incluses).
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const id = getRouterParam(event, 'id');
    const body = await readBody<{ startsOn?: unknown, endsOn?: unknown, reason?: unknown }>(event);
    if (!id || !isIsoDay(body?.startsOn)) throw bookingError(400, 'invalid_request');
    const endsOn = isIsoDay(body?.endsOn) ? body.endsOn : body.startsOn;
    if (endsOn < body.startsOn) throw bookingError(400, 'invalid_request');

    const row = must(await db.from('staff_absences')
        .insert({ staff_id: id, starts_on: body.startsOn, ends_on: endsOn, reason: cleanText(body?.reason, 80) })
        .select('id').single()) as { id: string };
    setResponseStatus(event, 201);
    return row;
});
