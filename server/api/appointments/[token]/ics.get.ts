/*
 * GET /api/appointments/:token/ics — fichier agenda (.ics) du rendez-vous, lien « Ajouter au calendrier » de l'e-mail.
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import { salon } from '../../../emails/texts';

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
/* RFC 5545 : virgules, points-virgules et antislashs échappés */
const escapeIcs = (value: string) => value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export default defineEventHandler(async (event) => {
    const row = await findAppointment(event, getRouterParam(event, 'token'));
    const db = serverSupabaseServiceRole(event);
    const { data } = await db.from('appointments')
        .select('ends_at, service:services(name), staff:staff_members(name)')
        .eq('token', row.token)
        .single();
    const details = data as unknown as { ends_at: string, service: { name: string } | null, staff: { name: string } | null };
    const manageUrl = `${siteUrl(event)}/reservation/${row.token}`;

    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Maison Ondine//Rendez-vous//FR',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${row.token}@maison-ondine`,
        `DTSTAMP:${stamp(new Date().toISOString())}`,
        `DTSTART:${stamp(row.starts_at)}`,
        `DTEND:${stamp(details.ends_at)}`,
        `SUMMARY:${escapeIcs(`${details.service?.name ?? 'Rendez-vous'} — ${salon.name}`)}`,
        `LOCATION:${escapeIcs(salon.address)}`,
        `DESCRIPTION:${escapeIcs(`Avec ${details.staff?.name ?? ''}. Déplacer ou annuler : ${manageUrl}`)}`,
        `URL:${manageUrl}`,
        `STATUS:${row.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
        'END:VEVENT',
        'END:VCALENDAR',
    ];

    setHeader(event, 'content-type', 'text/calendar; charset=utf-8');
    setHeader(event, 'content-disposition', 'attachment; filename="rendez-vous-maison-ondine.ics"');
    setHeader(event, 'cache-control', 'no-store');
    return `${lines.join('\r\n')}\r\n`;
});
