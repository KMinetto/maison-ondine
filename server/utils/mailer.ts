/*
 * Envoi des e-mails (API Brevo) et des SMS (toujours simulés), avec journal dans la table messages.
 * Sans clé Brevo (développement), ou pour une adresse de démonstration, l'e-mail est seulement journalisé.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminMessage, MessageKind } from '#shared/types/admin';
import { templates } from '../emails/templates.generated';

export type MessageStatus = AdminMessage['status'];

export interface OutgoingEmail {
    channel: 'email'
    kind: MessageKind
    to: string
    toName?: string
    subject: string
    html: string
    text: string
    replyTo?: string
    appointmentId?: string | null
    customerId?: string | null
}

export interface OutgoingSms {
    channel: 'sms'
    kind: MessageKind
    to: string
    text: string
    appointmentId?: string | null
    customerId?: string | null
}

export type Outgoing = OutgoingEmail | OutgoingSms;

/* Domaines fictifs : jamais d'envoi réel (données de démo, comptes supprimés, tests) */
const FAKE_DOMAINS = ['demo.maison-ondine.fr', 'invalid', 'exemple.fr', 'example.com', 'example.org'];
const isFakeAddress = (email: string) => FAKE_DOMAINS.some((domain) => email.toLowerCase().endsWith(`@${domain}`));

const escapeHtml = (value: string) => value
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Remplit un gabarit compilé : %%cle%% échappé, %%%cle%%% inséré tel quel */
export function renderTemplate(name: keyof typeof templates, values: Record<string, string>) {
    return templates[name]
        .replace(/%%%(\w+)%%%/g, (_, key: string) => values[key] ?? '')
        .replace(/%%(\w+)%%/g, (_, key: string) => escapeHtml(values[key] ?? ''));
}

export { escapeHtml };

async function sendEmail(message: OutgoingEmail): Promise<{ status: MessageStatus, providerId?: string, error?: string }> {
    const config = useRuntimeConfig();
    if (!config.brevoApiKey || !config.mailFrom || isFakeAddress(message.to)) return { status: 'simulated' };

    try {
        const response = await $fetch<{ messageId?: string }>('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: { 'api-key': config.brevoApiKey, accept: 'application/json' },
            body: {
                sender: { email: config.mailFrom, name: config.mailFromName || 'Maison Ondine' },
                to: [{ email: message.to, ...(message.toName ? { name: message.toName } : {}) }],
                replyTo: { email: message.replyTo || config.mailReplyTo || config.mailFrom },
                subject: message.subject,
                htmlContent: message.html,
                textContent: message.text,
                tags: [message.kind],
            },
            timeout: 10_000,
        });
        return { status: 'sent', providerId: response?.messageId };
    } catch (error) {
        const data = (error as { data?: { message?: string } }).data;
        return { status: 'failed', error: (data?.message ?? (error as Error).message).slice(0, 500) };
    }
}

/** Envoie (ou simule) chaque message et l'inscrit au journal. Ne lève jamais d'erreur ; renvoie le statut de chaque message. */
export async function deliver(db: SupabaseClient, messages: Outgoing[]) {
    const statuses: MessageStatus[] = [];
    for (const message of messages) {
        try {
            const result = message.channel === 'email' ? await sendEmail(message) : { status: 'simulated' as const };
            statuses.push(result.status);
            if (result.status !== 'sent') {
                console.info(`[message ${result.status}] ${message.channel} ${message.kind} → ${message.to}${'error' in result && result.error ? ` (${result.error})` : ''}`);
            }
            const { error } = await db.from('messages').insert({
                appointment_id: message.appointmentId ?? null,
                customer_id: message.customerId ?? null,
                channel: message.channel,
                kind: message.kind,
                recipient: message.to,
                subject: message.channel === 'email' ? message.subject : '',
                body: message.text,
                status: result.status,
                provider_id: 'providerId' in result ? result.providerId ?? null : null,
                error: 'error' in result ? result.error ?? null : null,
            });
            if (error) console.error('[message] journal :', error.message);
        } catch (error) {
            console.error('[message] envoi :', (error as Error).message);
            statuses.push('failed');
        }
    }
    return statuses;
}
