/*
 * Accès à l'administration : session + rôle (table staff_accounts).
 * owner : tout · staff : planning et réservations.
 */
import type { H3Event } from 'h3';
import { serverSupabaseServiceRole } from '#supabase/server';
import type { StaffRole } from '#shared/types/admin';

/** Vérifie le rôle ; renvoie la connexion à la base (clé secrète) */
export async function requireStaff(event: H3Event, roles: StaffRole[] = ['owner', 'staff']) {
    const user = await requireUser(event);
    const db = serverSupabaseServiceRole(event);
    const { data, error } = await db.from('staff_accounts').select('role, staff_id').eq('user_id', user.sub).maybeSingle();
    if (error) throw dbError(error.message);
    if (!data || !roles.includes(data.role as StaffRole)) throw createError({ statusCode: 403, statusMessage: 'forbidden' });
    return { db, user, role: data.role as StaffRole, staffId: data.staff_id as string | null };
}

/** Lecture d'une requête Supabase : données, ou erreur 500 */
export function must<T>(result: { data: T | null, error: { message: string } | null }) {
    if (result.error) throw dbError(result.error.message);
    return result.data as T;
}

/** Corps de requête : texte nettoyé et tronqué */
export const cleanText = (value: unknown, max = 500) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Lundi de la semaine d'un jour (« AAAA-MM-JJ ») */
export function mondayOf(day: string) {
    const weekday = isoWeekday(day);
    return addIsoDays(day, weekday === 0 ? -6 : 1 - weekday);
}

/** Bornes UTC [début du premier jour, début du jour suivant le dernier) en heure de Paris */
export function parisRange(from: string, days: number) {
    return {
        start: parisInstant(from, 0).toISOString(),
        end: parisInstant(addIsoDays(from, days), 0).toISOString(),
    };
}

/** Identifiant uuid (rendez-vous, clients, absences) : sinon 404 plutôt qu'une erreur de la base */
export function requireUuid(value: unknown) {
    if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw bookingError(404, 'not_found');
    return value;
}
