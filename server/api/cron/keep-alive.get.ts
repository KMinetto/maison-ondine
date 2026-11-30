/*
 * Appelé une fois par jour par Vercel (vercel.json) : une requête suffit à éviter
 * la mise en veille du projet Supabase gratuit après une semaine sans activité.
 */
import { serverSupabaseServiceRole } from '#supabase/server';

export default defineEventHandler(async (event) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || getHeader(event, 'authorization') !== `Bearer ${secret}`) {
        throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
    }

    const db = serverSupabaseServiceRole(event);
    const { error } = await db.from('settings').select('id').limit(1);
    if (error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error.message });

    return { ok: true, at: new Date().toISOString() };
});
