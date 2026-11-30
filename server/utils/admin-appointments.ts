/*
 * Rendez-vous vus par l'administration : sélection commune et conversion.
 */
import type { AdminAppointment, AppointmentSource } from '#shared/types/admin';
import type { BookingStatus } from '#shared/types/booking';

export const ADMIN_APPOINTMENT_FIELDS = `id, token, starts_at, ends_at, status, source, price, price_from, customer_note, internal_note,
    created_at, cancelled_at, customer_id, service_id, staff_id,
    customer:customers(full_name, email, phone),
    service:services(name, category_id),
    staff:staff_members(name, color)`;

export interface AdminAppointmentRow {
    id: string
    token: string
    starts_at: string
    ends_at: string
    status: BookingStatus
    source: AppointmentSource
    price: number | string | null
    price_from: boolean
    customer_note: string
    internal_note: string
    created_at: string
    cancelled_at: string | null
    customer_id: string
    service_id: string
    staff_id: string
    customer: { full_name: string, email: string, phone: string } | null
    service: { name: string, category_id: string } | null
    staff: { name: string, color: string } | null
}

export function toAdminAppointment(row: AdminAppointmentRow): AdminAppointment {
    const start = toParis(new Date(row.starts_at));
    const end = toParis(new Date(row.ends_at));
    return {
        id: row.id,
        token: row.token,
        day: start.day,
        time: minutesToClock(start.minutes),
        endTime: minutesToClock(end.minutes),
        startsAt: row.starts_at,
        duration: Math.round((Date.parse(row.ends_at) - Date.parse(row.starts_at)) / 60_000),
        customerId: row.customer_id,
        customerName: row.customer?.full_name ?? '',
        customerEmail: row.customer?.email ?? '',
        customerPhone: row.customer?.phone ?? '',
        serviceId: row.service_id,
        serviceName: row.service?.name ?? '',
        categoryId: row.service?.category_id ?? '',
        staffId: row.staff_id,
        staffName: row.staff?.name ?? '',
        staffColor: row.staff?.color ?? '#1D5B63',
        status: row.status,
        source: row.source,
        price: row.price === null ? null : Number(row.price),
        priceFrom: row.price_from,
        customerNote: row.customer_note,
        internalNote: row.internal_note,
        createdAt: row.created_at,
        cancelledAt: row.cancelled_at,
    };
}

/** « 9h–19h » à partir de deux heures « 09:00:00 » */
export function hoursLabel(start: string, end: string) {
    const short = (time: string) => {
        const minutes = clockToMinutes(time);
        const rest = minutes % 60;
        return `${Math.floor(minutes / 60)}h${rest ? String(rest).padStart(2, '0') : ''}`;
    };
    return `${short(start)}–${short(end)}`;
}
