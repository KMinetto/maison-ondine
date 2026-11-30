/*
 * POST /api/admin/closures — fermeture exceptionnelle (jours fériés, congés du salon).
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const body = await readBody<{ startsOn?: unknown, endsOn?: unknown, reason?: unknown }>(event);
    if (!isIsoDay(body?.startsOn)) throw bookingError(400, 'invalid_request');
    const endsOn = isIsoDay(body?.endsOn) ? body.endsOn : body.startsOn;
    if (endsOn < body.startsOn) throw bookingError(400, 'invalid_request');
    const row = must(await db.from('closures').insert({ starts_on: body.startsOn, ends_on: endsOn, reason: cleanText(body?.reason, 80) }).select('id').single());
    setResponseStatus(event, 201);
    return row;
});
