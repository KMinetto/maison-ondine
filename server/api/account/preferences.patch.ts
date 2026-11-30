/*
 * PATCH /api/account/preferences — rappels, notifications et coiffeur préféré.
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { AccountPreferences } from '#shared/types/account';

export default defineEventHandler(async (event) => {
    const { customer } = await requireCustomer(event);
    const body = await readBody<Partial<AccountPreferences>>(event);
    const flag = (value: unknown) => value === true;

    if (!body) throw bookingError(400, 'invalid_request');

    const db = serverSupabaseServiceRole(event);
    let preferred: string | null = null;
    if (typeof body.preferredStylistId === 'string') {
        const { data } = await db.from('staff_members').select('id').eq('id', body.preferredStylistId).eq('bookable', true).maybeSingle();
        if (!data) throw bookingError(400, 'invalid_request');
        preferred = data.id as string;
    }

    const { error } = await db.from('customers').update({
        email_confirmations: flag(body.emailConfirmations),
        sms_reminders: flag(body.smsReminders),
        email_followups: flag(body.emailFollowups),
        newsletter: flag(body.newsletter),
        preferred_staff_id: preferred,
    }).eq('id', customer.id);
    if (error) throw dbError(error.message);
    return { ok: true };
});
