/*
 * POST /api/admin/customers — nouveau client saisi au salon. 409 si l'e-mail existe déjà.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const body = await readBody<Record<string, unknown>>(event);
    const firstName = cleanText(body?.firstName, 60);
    const email = cleanText(body?.email, 254).toLowerCase();
    const phone = cleanText(body?.phone, 30);
    if (!firstName || !EMAIL.test(email) || (phone && !isPhone(phone))) throw bookingError(400, 'invalid_request');

    const { data, error } = await db.from('customers')
        .insert({ first_name: firstName, last_name: cleanText(body?.lastName, 60), email, phone })
        .select('id').single();
    if (error?.code === '23505') throw createError({ statusCode: 409, statusMessage: 'email_exists' });
    if (error) throw dbError(error.message);
    setResponseStatus(event, 201);
    return { id: data.id as string };
});
