/*
 * Messages liés à un rendez-vous : qui reçoit quoi, selon les réglages du salon
 * (notify_*) et les préférences du client.
 *
 * | Événement     | E-mail                              | SMS (simulé)                        |
 * |---------------|-------------------------------------|-------------------------------------|
 * | confirmation  | notify_confirmation + préférence    | notify_confirmation + rappels SMS   |
 * | moved         | notify_confirmation + préférence    | —                                   |
 * | reminder      | préférence e-mail du client         | notify_sms_reminder + rappels SMS   |
 * | cancellation  | notify_cancellation                 | notify_cancellation + rappels SMS   |
 */
import type { H3Event } from 'h3';
import { serverSupabaseServiceRole } from '#supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { emailTexts, smsTexts, salon, type MessageContext } from '../emails/texts';

export type AppointmentMessageKind = 'confirmation' | 'moved' | 'reminder' | 'cancellation';

const NBSP = ' ';

const NOTIFICATION_FIELDS = `id, token, starts_at, ends_at, price, price_from, sms_reminder,
    customer:customers(id, user_id, first_name, email, phone, email_confirmations, sms_reminders, deleted_at),
    service:services(name),
    staff:staff_members(name)`;

export interface NotificationRow {
    id: string
    token: string
    starts_at: string
    ends_at: string
    price: number | string | null
    price_from: boolean
    sms_reminder: boolean
    customer: {
        id: string
        user_id: string | null
        first_name: string
        email: string
        phone: string
        email_confirmations: boolean
        sms_reminders: boolean
        deleted_at: string | null
    } | null
    service: { name: string } | null
    staff: { name: string } | null
}

export interface NotificationSettings {
    notify_confirmation: boolean
    notify_sms_reminder: boolean
    notify_cancellation: boolean
    free_cancellation_hours: number
}

const paris = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', ...options });
const weekdayFormat = paris({ weekday: 'long' });
const weekdayDateFormat = paris({ weekday: 'long', day: 'numeric', month: 'long' });
const fullDateFormat = paris({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dayMonthFormat = paris({ day: 'numeric', month: 'long' });
const smsWeekdayFormat = paris({ weekday: 'short' });
const smsDayFormat = paris({ day: 'numeric', month: '2-digit' });
/** « 9/09 » (maquette 22b) */
const smsDay = (date: Date) => {
    const parts = Object.fromEntries(smsDayFormat.formatToParts(date).map((part) => [part.type, part.value]));
    return `${Number(parts.day)}/${parts.month}`;
};
const timeFormat = paris({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Adresse publique du site : NUXT_PUBLIC_SITE_URL, sinon l'adresse de la requête */
export function siteUrl(event: H3Event) {
    const configured = useRuntimeConfig(event).public.siteUrl as string | undefined;
    return (configured || getRequestURL(event).origin).replace(/\/$/, '');
}

function formatPrice(row: NotificationRow) {
    if (row.price === null) return 'Offert';
    const price = `${Number(row.price)}${NBSP}€`;
    return row.price_from ? `dès${NBSP}${price}` : price;
}

export function contextFor(row: NotificationRow, settings: NotificationSettings, site: string): MessageContext {
    const start = new Date(row.starts_at);
    const deadline = new Date(start.getTime() - settings.free_cancellation_hours * 3_600_000);
    const today = parisToday();
    const daysAhead = Math.round((Date.parse(toParis(start).day) - Date.parse(today)) / 86_400_000);
    const host = site.replace(/^https?:\/\//, '');
    const smsTime = timeFormat.format(start).replace(':', 'h');

    return {
        firstName: row.customer?.first_name ?? '',
        serviceName: row.service?.name ?? '',
        staffName: row.staff?.name ?? '',
        weekday: weekdayFormat.format(start),
        weekdayDate: weekdayDateFormat.format(start),
        fullDate: capitalize(fullDateFormat.format(start)),
        dayMonth: dayMonthFormat.format(start),
        time: timeFormat.format(start),
        endTime: timeFormat.format(new Date(row.ends_at)),
        smsDate: `${smsWeekdayFormat.format(start)} ${smsDay(start)}`,
        smsTime,
        price: formatPrice(row),
        soon: daysAhead >= 1 && daysAhead <= 6,
        freeUntil: deadline.getTime() > Date.now()
            ? { weekdayDate: weekdayDateFormat.format(deadline), time: timeFormat.format(deadline), today: toParis(deadline).day === today }
            : null,
        manageUrl: `${site}/reservation/${row.token}`,
        calendarUrl: `${site}/api/appointments/${row.token}/ics`,
        bookUrl: `${site}/reservation`,
        shortUrl: `${host}/r/${row.token}`,
        siteHost: host,
    };
}

function footer(site: string) {
    return { address: salon.address, phone: salon.phone, privacyUrl: `${site}/mentions-legales#confidentialite` };
}

/** Version texte : mêmes informations, sans mise en forme */
const plain = (...blocks: (string | false | null | undefined)[]) =>
    [...blocks.filter(Boolean), '—', `${salon.name} · ${salon.address} · ${salon.phone}`].join('\n\n');

export function composeEmail(kind: AppointmentMessageKind, c: MessageContext, site: string) {
    if (kind === 'confirmation' || kind === 'moved') {
        const t = emailTexts[kind](c);
        const rows = emailTexts.rows(c);
        const note = emailTexts.changeNote(c);
        const rowsHtml = rows.map(([label, value]) =>
            `<tr><td style="padding:11px 16px 11px 0;border-top:1px solid #E2D9CC;color:#6B6054;text-align:left;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td>`
            + `<td style="padding:11px 0;border-top:1px solid #E2D9CC;text-align:right">${escapeHtml(value)}</td></tr>`).join('');
        return {
            subject: t.subject,
            html: renderTemplate('confirmation', {
                ...footer(site), subject: t.subject, preview: t.preview, overline: t.overline, title: t.title, intro: t.intro,
                rows: rowsHtml, calendarUrl: c.calendarUrl, manageUrl: c.manageUrl, note,
            }),
            text: plain(t.title, t.intro, rows.map(([label, value]) => `${label} : ${value}`).join('\n'),
                `Ajouter au calendrier : ${c.calendarUrl}`, `Déplacer ou annuler : ${c.manageUrl}`, note),
        };
    }
    if (kind === 'reminder') {
        const t = emailTexts.reminder(c);
        return {
            subject: t.subject,
            html: renderTemplate('reminder', {
                ...footer(site), subject: t.subject, preview: t.preview, overline: t.overline, title: t.title,
                serviceName: c.serviceName, when: t.when, intro: t.intro, manageUrl: c.manageUrl, note: t.note,
            }),
            text: plain(t.title, `${c.serviceName}\n${t.when}`, t.intro, `Déplacer ou annuler : ${c.manageUrl}`, t.note),
        };
    }
    const t = emailTexts.cancellation(c);
    return {
        subject: t.subject,
        html: renderTemplate('notice', {
            ...footer(site), subject: t.subject, preview: t.preview, overline: t.overline, overlineColor: '#6B6054',
            title: t.title, intro: t.intro, action: t.action, actionUrl: c.bookUrl, note: t.note,
        }),
        text: plain(t.title, t.intro, `${t.action} : ${c.bookUrl}`, t.note),
    };
}

/** Messages à envoyer pour un rendez-vous (lecture de la base, aucune écriture) */
export async function composeAppointmentMessages(db: SupabaseClient, appointmentId: string, kind: AppointmentMessageKind, site: string): Promise<Outgoing[]> {
    const [{ data: row }, { data: settings }] = await Promise.all([
        db.from('appointments').select(NOTIFICATION_FIELDS).eq('id', appointmentId).maybeSingle(),
        db.from('settings').select('notify_confirmation, notify_sms_reminder, notify_cancellation, free_cancellation_hours').single(),
    ]);
    const appointment = row as unknown as NotificationRow | null;
    const customer = appointment?.customer;
    if (!appointment || !customer || customer.deleted_at || !settings) return [];

    const rules = settings as NotificationSettings;
    const c = contextFor(appointment, rules, site);
    // Client avec un compte : sa préférence actuelle ; sinon, la case cochée à la réservation
    const wantsSms = (customer.user_id ? customer.sms_reminders : appointment.sms_reminder) && isPhone(customer.phone);
    const sendEmail = {
        confirmation: rules.notify_confirmation && customer.email_confirmations,
        moved: rules.notify_confirmation && customer.email_confirmations,
        reminder: customer.email_confirmations,
        cancellation: rules.notify_cancellation,
    }[kind];
    const sendSms = {
        confirmation: rules.notify_confirmation,
        moved: false,
        reminder: rules.notify_sms_reminder,
        cancellation: rules.notify_cancellation,
    }[kind] && wantsSms;

    const messages: Outgoing[] = [];
    const ids = { appointmentId: appointment.id, customerId: customer.id };
    if (sendEmail && customer.email) {
        messages.push({ channel: 'email', kind, to: customer.email, toName: customer.first_name || undefined, ...composeEmail(kind, c, site), ...ids });
    }
    if (sendSms && kind !== 'moved') {
        messages.push({ channel: 'sms', kind, to: customer.phone, text: smsTexts[kind](c), ...ids });
    }
    return messages;
}

/**
 * Prépare les messages tout de suite (les données peuvent changer juste après, ex. compte supprimé),
 * puis les envoie après la réponse : une panne de Brevo ne bloque jamais une réservation.
 */
export async function notifyAppointment(event: H3Event, appointmentId: string, kind: AppointmentMessageKind) {
    const db = serverSupabaseServiceRole(event);
    try {
        const messages = await composeAppointmentMessages(db, appointmentId, kind, siteUrl(event));
        if (messages.length) event.waitUntil(deliver(db, messages));
    } catch (error) {
        console.error(`[message] ${kind} :`, (error as Error).message);
    }
}
