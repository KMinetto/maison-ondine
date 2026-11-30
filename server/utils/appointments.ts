/*
 * Rendez-vous : lecture par jeton, conversion vers le contrat du tunnel, validation des saisies.
 */
import type { H3Event } from 'h3';
import { serverSupabaseServiceRole } from '#supabase/server';
import type { Booking, BookingStatus, Customer } from '#shared/types/booking';

export const APPOINTMENT_FIELDS = 'id, token, service_id, staff_id, starts_at, status, created_at, customer_note, sms_reminder, customer:customers(email, full_name, phone)';

interface AppointmentRow {
    id: string
    token: string
    service_id: string
    staff_id: string
    starts_at: string
    status: BookingStatus
    created_at: string
    customer_note: string
    sms_reminder: boolean
    customer: { email: string, full_name: string, phone: string } | null
}

export function toBooking(row: AppointmentRow): Booking {
    const { day, minutes } = toParis(new Date(row.starts_at));
    return {
        token: row.token,
        prestationId: row.service_id,
        stylistId: row.staff_id,
        day,
        time: minutesToClock(minutes),
        status: row.status,
        createdAt: row.created_at,
        customer: {
            name: row.customer?.full_name ?? '',
            email: row.customer?.email ?? '',
            phone: row.customer?.phone ?? '',
            notes: row.customer_note,
            smsReminder: row.sms_reminder,
        },
    };
}

const TOKEN = /^[A-Za-z0-9]{10,32}$/;

export async function findAppointment(event: H3Event, token: unknown) {
    if (typeof token !== 'string' || !TOKEN.test(token)) throw bookingError(404, 'not_found');
    const db = serverSupabaseServiceRole(event);
    const { data, error } = await db.from('appointments').select(APPOINTMENT_FIELDS).eq('token', token).maybeSingle();
    if (error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: error.message });
    if (!data) throw bookingError(404, 'not_found');
    return data as unknown as AppointmentRow;
}

export const isActive = (status: BookingStatus) => status === 'pending' || status === 'confirmed';

/** Déplacement et annulation en ligne possibles jusqu'à N heures avant le rendez-vous */
export function isWithinFreePeriod(startsAt: string, freeCancellationHours: number) {
    return Date.parse(startsAt) - Date.now() > freeCancellationHours * 3_600_000;
}

/** Jeton du lien « Gérer mon rendez-vous » : 16 caractères sans ambiguïté (≈ 93 bits) */
export function newToken() {
    const alphabet = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const values = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(values, (value) => alphabet[value % alphabet.length]).join('');
}

/** Numéro français : 10 chiffres, ou 11 avec l'indicatif 33 */
export function isPhone(phone: string) {
    const digits = phone.replace(/\D/g, '');
    return digits.length === 10 || (digits.length === 11 && digits.startsWith('33'));
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** Mêmes règles que le formulaire (CustomerForm.vue) ; renvoie null si la saisie est invalide */
export function parseCustomer(value: unknown): Customer | null {
    if (!value || typeof value !== 'object') return null;
    const input = value as Record<string, unknown>;
    const text = (key: string, max: number) => (typeof input[key] === 'string' ? (input[key] as string).trim().slice(0, max) : '');

    const customer: Customer = {
        name: text('name', 120),
        phone: text('phone', 30),
        email: text('email', 254).toLowerCase(),
        notes: text('notes', 1000),
        smsReminder: input.smsReminder === true,
    };

    if (!customer.name || !isPhone(customer.phone) || !EMAIL.test(customer.email)) return null;
    return customer;
}

/** Code d'erreur Postgres de la contrainte d'exclusion (chevauchement) */
export const OVERLAP = '23P01';
