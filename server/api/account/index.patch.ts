/*
 * PATCH /api/account — prénom, nom, téléphone. L'e-mail se change par Supabase Auth
 * (confirmation par lien), la fiche suit automatiquement (déclencheur link_customer_account).
 */
import type { AccountIdentityUpdate } from '#shared/types/account';

export default defineEventHandler(async (event) => {
    const { customer, db } = await requireCustomer(event);
    const body = await readBody<Partial<AccountIdentityUpdate>>(event);
    const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

    const firstName = text(body?.firstName, 60);
    const lastName = text(body?.lastName, 60);
    const phone = text(body?.phone, 30);
    if (!firstName || !isPhone(phone)) throw bookingError(400, 'invalid_request');

    const { data, error } = await db.from('customers')
        .update({ first_name: firstName, last_name: lastName, phone })
        .eq('id', customer.id)
        .select('updated_at')
        .single();
    if (error) throw dbError(error.message);
    return { updatedAt: data.updated_at as string };
});
