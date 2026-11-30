/*
 * POST /api/contact — formulaire de contact : e-mail texte au salon (NUXT_CONTACT_TO),
 * avec l'adresse du visiteur en « Répondre à ».
 */
import { serverSupabaseServiceRole } from '#supabase/server';

const SUBJECTS: Record<string, string> = {
    'prestation': 'Une question sur une prestation',
    'mariage': 'Devis mariage ou cérémonie',
    'rendez-vous': 'Un rendez-vous existant',
    'autre': 'Autre demande',
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export default defineEventHandler(async (event) => {
    const body = await readBody<Record<string, unknown>>(event);
    const text = (key: string, max: number) => (typeof body?.[key] === 'string' ? (body[key] as string).trim().slice(0, max) : '');
    const name = text('name', 120);
    const phone = text('phone', 30);
    const email = text('email', 254).toLowerCase();
    const subject = SUBJECTS[text('subject', 30)] ?? SUBJECTS.autre!;
    const message = text('message', 5000);

    // Champ piège rempli : un robot. On répond comme si tout allait bien.
    if (text('website', 200)) return { ok: true };
    if (!name || !EMAIL.test(email) || !message || body?.consent !== true || (phone && !isPhone(phone))) {
        throw createError({ statusCode: 400, statusMessage: 'invalid_request' });
    }

    const config = useRuntimeConfig(event);
    const to = config.contactTo || config.mailFrom;
    if (!to) throw createError({ statusCode: 503, statusMessage: 'contact_unavailable' });

    const content = [
        `${name} vous écrit depuis le formulaire de contact.`,
        `Sujet : ${subject}`,
        `E-mail : ${email}`,
        phone ? `Téléphone : ${phone}` : '',
        '',
        message,
    ].filter((line, index) => line || index === 4).join('\n');

    const [status] = await deliver(serverSupabaseServiceRole(event), [{
        channel: 'email',
        kind: 'contact',
        to,
        subject: `Contact — ${subject} — ${name}`,
        html: `<pre style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(content)}</pre>`,
        text: content,
        replyTo: email,
    }]);
    if (status === 'failed') throw createError({ statusCode: 502, statusMessage: 'send_failed' });
    return { ok: true };
});
