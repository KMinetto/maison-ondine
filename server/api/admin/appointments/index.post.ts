/*
 * POST /api/admin/appointments — nouveau rendez-vous saisi par le salon.
 * Client existant (customerId) ou nouveau client (customer). 409 slot_taken si le coiffeur est déjà pris.
 */
import type { AppointmentDraft } from '#shared/types/admin';

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event);
    const body = await readBody<Partial<AppointmentDraft>>(event);
    if (!body || typeof body.serviceId !== 'string' || typeof body.staffId !== 'string' || !isIsoDay(body.day) || !isClock(body.time)) {
        throw bookingError(400, 'invalid_request');
    }

    let customerId = typeof body.customerId === 'string' ? requireUuid(body.customerId) : null;
    if (!customerId && body.customer) {
        const email = cleanText(body.customer.email, 254).toLowerCase();
        const firstName = cleanText(body.customer.firstName, 60);
        const phone = cleanText(body.customer.phone, 30);
        if (!firstName || !EMAIL.test(email) || (phone && !isPhone(phone))) throw bookingError(400, 'invalid_request');
        const existing = must(await db.from('customers').select('id').eq('email', email).maybeSingle()) as { id: string } | null;
        customerId = existing?.id ?? (must(await db.from('customers').insert({
            email, first_name: firstName, last_name: cleanText(body.customer.lastName, 60), phone,
        }).select('id').single()) as { id: string }).id;
    }
    if (!customerId) throw bookingError(400, 'invalid_request');
    const known = must(await db.from('customers').select('id').eq('id', customerId).is('deleted_at', null).maybeSingle());
    if (!known) throw bookingError(400, 'invalid_request');

    const { data, error } = await db.rpc('admin_book_appointment', {
        p_token: newToken(),
        p_service_id: body.serviceId,
        p_staff_id: body.staffId,
        p_starts_at: parisInstant(body.day, clockToMinutes(body.time)).toISOString(),
        p_customer_id: customerId,
        p_note: cleanText(body.note, 2000),
    });
    if (error?.code === OVERLAP) throw bookingError(409, 'slot_taken');
    if (error?.message === 'service_unavailable' || error?.message === 'staff_not_qualified') throw bookingError(400, 'invalid_request');
    if (error || !data) throw dbError(error?.message);

    const id = (data as { id: string }).id;
    await notifyAppointment(event, id, 'confirmation');
    const fresh = await db.from('appointments').select(ADMIN_APPOINTMENT_FIELDS).eq('id', id).single();
    setResponseStatus(event, 201);
    return toAdminAppointment(must(fresh) as unknown as AdminAppointmentRow);
});
