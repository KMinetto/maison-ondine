/*
 * GET /api/dev/emails?type=confirmation|moved|reminder|cancellation[&sms=1] — aperçu des messages
 * avec les données de la maquette. Développement uniquement (404 en production).
 */
import { smsTexts } from '../../emails/texts';

export default defineEventHandler((event) => {
    if (!import.meta.dev) throw createError({ statusCode: 404 });
    const query = getQuery(event);
    const kind = (['confirmation', 'moved', 'reminder', 'cancellation'] as const).find((value) => value === query.type) ?? 'confirmation';

    const start = new Date(Date.now() + (kind === 'reminder' ? 1 : 3) * 86_400_000);
    start.setUTCHours(13, 30, 0, 0);
    const row: NotificationRow = {
        id: 'apercu', token: 'k4XqApercu2026', starts_at: start.toISOString(), ends_at: new Date(start.getTime() + 180 * 60_000).toISOString(),
        price: 180, price_from: false, sms_reminder: true,
        customer: { id: 'apercu', user_id: null, first_name: 'Camille', email: 'camille@exemple.fr', phone: '06 12 34 56 78', email_confirmations: true, sms_reminders: true, deleted_at: null },
        service: { name: 'Balayage Lumière' }, staff: { name: 'Léa' },
    };
    const site = siteUrl(event);
    const context = contextFor(row, { notify_confirmation: true, notify_sms_reminder: true, notify_cancellation: true, free_cancellation_hours: 24 }, site);

    if (query.sms) {
        const text = kind === 'moved' ? '' : smsTexts[kind](context);
        return { kind, length: text.length, text };
    }
    setHeader(event, 'content-type', 'text/html; charset=utf-8');
    return composeEmail(kind, context, site).html;
});
