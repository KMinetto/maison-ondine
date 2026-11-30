/*
 * Rappel de la veille, appelé une fois par jour par Vercel (vercel.json, 9 h UTC ≈ 10 h à Paris).
 * Chaque rendez-vous actif du lendemain est « réservé » (reminder_sent_at) avant l'envoi :
 * deux appels simultanés n'envoient jamais deux rappels.
 */
import { serverSupabaseServiceRole } from '#supabase/server';

export default defineEventHandler(async (event) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || getHeader(event, 'authorization') !== `Bearer ${secret}`) {
        throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
    }

    const db = serverSupabaseServiceRole(event);
    const tomorrow = addIsoDays(parisToday(), 1);
    const { data, error } = await db.from('appointments')
        .update({ reminder_sent_at: new Date().toISOString() })
        .in('status', ['pending', 'confirmed'])
        .is('reminder_sent_at', null)
        .gte('starts_at', parisInstant(tomorrow, 0).toISOString())
        .lt('starts_at', parisInstant(addIsoDays(tomorrow, 1), 0).toISOString())
        .select('id');
    if (error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error.message });

    const site = siteUrl(event);
    let messages = 0;
    for (const { id } of data as { id: string }[]) {
        const outgoing = await composeAppointmentMessages(db, id, 'reminder', site);
        await deliver(db, outgoing);
        messages += outgoing.length;
    }

    return { ok: true, day: tomorrow, appointments: data.length, messages };
});
