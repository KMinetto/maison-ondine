/*
 * Actions de l'administration sur un rendez-vous. Les erreurs sont traduites en messages affichables.
 */
import type { AdminAppointment, AppointmentDraft } from '#shared/types/admin';
import type { BookingStatus } from '#shared/types/booking';
import { adminTexts, appointmentFormTexts } from '~/data/admin';

export class AdminActionError extends Error {}

function toMessage(error: unknown) {
    const status = (error as { statusMessage?: string }).statusMessage;
    if (status === 'slot_taken') return appointmentFormTexts.errors.taken;
    if (status === 'invalid_request') return appointmentFormTexts.errors.invalid;
    return adminTexts.error;
}

async function run<T>(action: () => Promise<T>) {
    try {
        return await action();
    } catch (error) {
        throw new AdminActionError(toMessage(error));
    }
}

export function useAdminAppointments() {
    const update = (id: string, body: { internalNote?: string, status?: BookingStatus }) =>
        run(() => $fetch<AdminAppointment>(`/api/admin/appointments/${id}`, { method: 'PATCH', body }));

    const move = (id: string, body: { day: string, time: string, staffId: string }) =>
        run(() => $fetch<AdminAppointment>(`/api/admin/appointments/${id}/move`, { method: 'POST', body }));

    const create = (draft: AppointmentDraft) =>
        run(() => $fetch<AdminAppointment>('/api/admin/appointments', { method: 'POST', body: draft }));

    return { update, move, create };
}
