/*
 * Réservation : appels à l'API (server/api), adossée à Supabase depuis le lot 4.
 * Les erreurs métier de l'API sont converties en erreurs typées pour les pages du tunnel.
 */
import type { Booking, BookingRequest, DayAvailability, SlotSuggestion } from '#shared/types/booking';

export type { Booking, BookingRequest, Customer, DayAvailability, Slot, SlotSuggestion } from '#shared/types/booking';

export class BookingConflictError extends Error {
    constructor(public suggestions: SlotSuggestion[]) {
        super('Créneau déjà réservé');
        this.name = 'BookingConflictError';
    }
}

export class BookingNotFoundError extends Error {
    constructor() {
        super('Rendez-vous introuvable');
        this.name = 'BookingNotFoundError';
    }
}

/** Moins de 24 h avant le rendez-vous : il faut appeler le salon */
export class BookingTooLateError extends Error {
    constructor() {
        super('Délai de modification dépassé');
        this.name = 'BookingTooLateError';
    }
}

/** Trop de rendez-vous à venir pour ce client */
export class BookingLimitError extends Error {
    constructor() {
        super('Nombre maximum de rendez-vous atteint');
        this.name = 'BookingLimitError';
    }
}

interface ApiError {
    statusCode?: number
    statusMessage?: string
    data?: { suggestions?: SlotSuggestion[] }
}

/** Traduit la réponse d'erreur de l'API (createError côté serveur) */
function toBookingError(error: unknown) {
    const body = (error as { data?: ApiError }).data;
    switch (body?.statusMessage) {
        case 'slot_taken': return new BookingConflictError(body.data?.suggestions ?? []);
        case 'not_found': return new BookingNotFoundError();
        case 'too_late': return new BookingTooLateError();
        case 'too_many_active': return new BookingLimitError();
        default: return error;
    }
}

async function call<T>(request: () => Promise<T>) {
    try {
        return await request();
    } catch (error) {
        throw toBookingError(error);
    }
}

export function useBooking() {
    /** Disponibilités sur `count` jours d'ouverture à partir de `from` */
    function getDisponibilites(prestationId: string, stylistId: string, from: string, count = 7, ignoreToken?: string) {
        return call(() => $fetch<DayAvailability[]>('/api/availability', {
            query: { service: prestationId, stylist: stylistId, from, count, ignore: ignoreToken },
        }));
    }

    /** Premier jour avec au moins un créneau libre */
    async function getPremierJourLibre(prestationId: string, stylistId: string) {
        const { day } = await call(() => $fetch<{ day: string }>('/api/availability/first-day', {
            query: { service: prestationId, stylist: stylistId },
        }));
        return day;
    }

    function reserver(request: BookingRequest) {
        return call(() => $fetch<Booking>('/api/appointments', { method: 'POST', body: request }));
    }

    function getRendezVous(token: string) {
        return call(() => $fetch<Booking>(`/api/appointments/${encodeURIComponent(token)}`));
    }

    function deplacer(token: string, day: string, time: string) {
        return call(() => $fetch<Booking>(`/api/appointments/${encodeURIComponent(token)}`, { method: 'PATCH', body: { day, time } }));
    }

    function annuler(token: string) {
        return call(() => $fetch<Booking>(`/api/appointments/${encodeURIComponent(token)}/cancel`, { method: 'POST' }));
    }

    return { getDisponibilites, getPremierJourLibre, reserver, getRendezVous, deplacer, annuler };
}
