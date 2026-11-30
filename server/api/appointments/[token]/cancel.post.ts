/*
 * POST /api/appointments/:token/cancel — annuler (gratuit jusqu'à 24 h avant).
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { Booking } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<Booking> => {
    const row = await findAppointment(event, getRouterParam(event, 'token'));
    if (row.status === 'cancelled') return toBooking(row);
    if (!isActive(row.status)) throw bookingError(409, 'not_active');

    const rules = await loadRules(event);
    if (!isWithinFreePeriod(row.starts_at, rules.freeCancellationHours)) throw bookingError(403, 'too_late');

    const db = serverSupabaseServiceRole(event);
    const { error } = await db.from('appointments')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('token', row.token);
    if (error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error.message });

    await notifyAppointment(event, row.id, 'cancellation');
    return toBooking({ ...row, status: 'cancelled' });
});
