/*
 * GET /api/appointments/:token — rendez-vous du lien « Gérer mon rendez-vous ».
 */
import type { Booking } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<Booking> => {
    const row = await findAppointment(event, getRouterParam(event, 'token'));
    setHeader(event, 'cache-control', 'no-store');
    return toBooking(row);
});
