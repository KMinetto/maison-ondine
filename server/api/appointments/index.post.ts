/*
 * POST /api/appointments — réserver un créneau.
 * 201 : rendez-vous créé. 409 slot_taken : créneau pris entre-temps, avec les 3 créneaux libres les plus proches.
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { Booking, BookingRequest } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<Booking> => {
    const body = await readBody<Partial<BookingRequest>>(event);
    const customer = parseCustomer(body?.customer);

    if (!body || typeof body.prestationId !== 'string' || typeof body.stylistId !== 'string'
        || !isIsoDay(body.day) || !isClock(body.time) || !customer) {
        throw bookingError(400, 'invalid_request');
    }
    // Champ piège rempli : un robot, pas un client
    if (body.website) throw bookingError(400, 'invalid_request');

    const agenda = await loadAgenda(event, body.prestationId);
    const candidates = candidatesFor(agenda, body.stylistId);
    if (!candidates.length) throw bookingError(400, 'invalid_request');

    const { day } = body;
    const start = clockToMinutes(body.time);
    /* Après un refus de la base, l'agenda chargé est périmé : on le relit pour ne proposer que des créneaux vraiment libres */
    const conflict = async (stale: boolean) => {
        const fresh = stale ? await loadAgenda(event, agenda.serviceId) : agenda;
        return bookingError(409, 'slot_taken', { suggestions: suggestionsAfter(fresh, day, start) });
    };

    if (import.meta.dev && body.simulateConflict) throw await conflict(false);

    const db = serverSupabaseServiceRole(event);
    const startsAt = parisInstant(day, start).toISOString();
    let collided = false;

    for (const staffId of candidates) {
        if (!isOffered(agenda, staffId, day, start) || !isFree(agenda, staffId, day, start)) continue;

        const token = newToken();
        const { data, error } = await db.rpc('book_appointment', {
            p_token: token,
            p_service_id: agenda.serviceId,
            p_staff_id: staffId,
            p_starts_at: startsAt,
            p_email: customer.email,
            p_full_name: customer.name,
            p_phone: customer.phone,
            p_note: customer.notes,
            p_sms_reminder: customer.smsReminder,
        });

        // Pris par quelqu'un d'autre à l'instant : on essaie le coiffeur suivant (« Peu importe »)
        if (error?.code === OVERLAP) {
            collided = true;
            continue;
        }
        if (error?.message === 'too_many_active') throw bookingError(409, 'too_many_active');
        if (error?.message === 'service_unavailable' || error?.message === 'staff_not_qualified') throw bookingError(404, 'service_unavailable');
        if (error || !data) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error?.message });

        const row = data as { id: string, created_at: string, status: Booking['status'] };
        await notifyAppointment(event, row.id, 'confirmation');
        setResponseStatus(event, 201);
        return {
            token,
            prestationId: agenda.serviceId,
            stylistId: staffId,
            day,
            time: minutesToClock(start),
            status: row.status,
            createdAt: row.created_at,
            customer,
        };
    }

    throw await conflict(collided);
});
