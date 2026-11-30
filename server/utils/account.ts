/*
 * Session et fiche client côté serveur.
 * Les données ne passent jamais par le client Supabase du navigateur : chaque route vérifie
 * la session (cookie) puis lit la base avec la clé secrète.
 */
import type { H3Event } from 'h3';
import { serverSupabaseServiceRole, serverSupabaseUser } from '#supabase/server';

export interface CustomerRow {
    id: string
    user_id: string | null
    email: string
    first_name: string
    last_name: string
    full_name: string
    phone: string
    sms_reminders: boolean
    usual_staff_id: string | null
    color_formula: string
    hair_type: string
    private_note: string
    preferred_staff_id: string | null
    email_confirmations: boolean
    email_followups: boolean
    newsletter: boolean
    created_at: string
    updated_at: string
}

export const dbError = (message?: string) => createError({ statusCode: 500, statusMessage: 'database_error', message });

/** Utilisateur connecté, ou 401 */
export async function requireUser(event: H3Event) {
    const user = await serverSupabaseUser(event).catch(() => null);
    if (!user?.sub) throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
    return user;
}

/** Fiche client du compte connecté, ou 401 / 404 */
export async function requireCustomer(event: H3Event) {
    const user = await requireUser(event);
    const db = serverSupabaseServiceRole(event);
    const { data, error } = await db.from('customers').select('*').eq('user_id', user.sub).maybeSingle();
    if (error) throw dbError(error.message);
    if (!data) throw createError({ statusCode: 404, statusMessage: 'no_customer' });
    return { user, customer: data as CustomerRow, db };
}
