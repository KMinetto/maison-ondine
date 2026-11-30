/*
 * PATCH /api/appointments/:token { day, time } — déplacer chez le même coiffeur.
 * 403 too_late : moins de 24 h avant le rendez-vous (il faut appeler le salon).
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { Booking } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<Booking> => {
    const token = getRouterParam(event, 'token');
    const body = await readBody<{ day?: unknown, time?: unknown }>(event);
    if (!isIsoDay(body?.day) || !isClock(body?.time)) throw bookingError(400, 'invalid_request');

    const row = await findAppointment(event, token);
    if (!isActive(row.status)) throw bookingError(409, 'not_active');

    const agenda = await loadAgenda(event, row.service_id);
    if (!isWithinFreePeriod(row.starts_at, agenda.rules.freeCancellationHours)) throw bookingError(403, 'too_late');

    const { day } = body;
    const start = clockToMinutes(body.time);
    const conflict = async (stale: boolean) => {
        const fresh = stale ? await loadAgenda(event, row.service_id) : agenda;
        return bookingError(409, 'slot_taken', { suggestions: suggestionsAfter(fresh, day, start, [row.staff_id], row.token) });
    };

    if (!isOffered(agenda, row.staff_id, day, start) || !isFree(agenda, row.staff_id, day, start, row.token)) throw await conflict(false);

    const db = serverSupabaseServiceRole(event);
    const { error } = await db.rpc('reschedule_appointment', { p_token: row.token, p_starts_at: parisInstant(day, start).toISOString() });
    if (error?.code === OVERLAP) throw await conflict(true);
    if (error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error.message });

    await notifyAppointment(event, row.id, 'moved');
    return toBooking(await findAppointment(event, row.token));
});
