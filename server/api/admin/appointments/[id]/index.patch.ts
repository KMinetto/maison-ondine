/*
 * PATCH /api/admin/appointments/:id — note interne et statut (absente, annulé, terminé, confirmé).
 */
import type { BookingStatus } from '#shared/types/booking';

const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'];

export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event);
    const id = requireUuid(getRouterParam(event, 'id'));
    const body = await readBody<{ internalNote?: unknown, status?: unknown }>(event);
    const update: Record<string, unknown> = {};

    if (typeof body?.internalNote === 'string') update.internal_note = cleanText(body.internalNote, 2000);
    if (typeof body?.status === 'string') {
        if (!STATUSES.includes(body.status as BookingStatus)) throw bookingError(400, 'invalid_request');
        update.status = body.status;
        update.cancelled_at = body.status === 'cancelled' ? new Date().toISOString() : null;
    }
    if (!id || !Object.keys(update).length) throw bookingError(400, 'invalid_request');

    // Annulation d'un rendez-vous actif : le client est prévenu
    const previous = update.status === 'cancelled'
        ? (await db.from('appointments').select('status').eq('id', id).maybeSingle()).data as { status: BookingStatus } | null
        : null;

    const { data, error } = await db.from('appointments').update(update).eq('id', id).select(ADMIN_APPOINTMENT_FIELDS).maybeSingle();
    // Remise en « confirmé » d'un créneau repris entre-temps
    if (error?.code === OVERLAP) throw bookingError(409, 'slot_taken');
    if (error) throw dbError(error.message);
    if (!data) throw bookingError(404, 'not_found');
    if (previous && isActive(previous.status)) await notifyAppointment(event, id, 'cancellation');
    return toAdminAppointment(data as unknown as AdminAppointmentRow);
});
