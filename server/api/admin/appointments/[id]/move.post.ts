/*
 * POST /api/admin/appointments/:id/move — déplacer (jour, heure, coiffeur). Pas de délai minimum.
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event);
    const id = requireUuid(getRouterParam(event, 'id'));
    const body = await readBody<{ day?: unknown, time?: unknown, staffId?: unknown }>(event);
    if (!id || !isIsoDay(body?.day) || !isClock(body?.time) || typeof body?.staffId !== 'string') throw bookingError(400, 'invalid_request');

    const { data, error } = await db.rpc('admin_move_appointment', {
        p_id: id,
        p_starts_at: parisInstant(body.day, clockToMinutes(body.time)).toISOString(),
        p_staff_id: body.staffId,
    });
    if (error?.code === OVERLAP) throw bookingError(409, 'slot_taken');
    if (error?.message === 'not_found') throw bookingError(404, 'not_found');
    if (error?.message === 'not_active') throw bookingError(409, 'not_active');
    if (error?.message === 'staff_not_qualified') throw bookingError(400, 'invalid_request');
    if (error || !data) throw dbError(error?.message);

    await notifyAppointment(event, id, 'moved');
    const fresh = await db.from('appointments').select(ADMIN_APPOINTMENT_FIELDS).eq('id', id).single();
    return toAdminAppointment(must(fresh) as unknown as AdminAppointmentRow);
});
