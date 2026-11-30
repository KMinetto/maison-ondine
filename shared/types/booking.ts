/*
 * Contrat entre le tunnel (app/) et l'API (server/api).
 * Jours au format « AAAA-MM-JJ », heures « H:MM », toujours en heure de Paris.
 */

export const ANY_STYLIST = 'any';

export interface Slot {
    time: string
    free: boolean
    /** Coiffeur qui prendrait ce créneau (utile pour « Peu importe ») */
    stylistId?: string
}

export interface DayAvailability {
    day: string
    slots: Slot[]
    freeCount: number
}

export interface Customer {
    name: string
    phone: string
    email: string
    notes: string
    smsReminder: boolean
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export interface Booking {
    token: string
    prestationId: string
    stylistId: string
    day: string
    time: string
    customer: Customer
    status: BookingStatus
    createdAt: string
}

export interface BookingRequest {
    prestationId: string
    /** id d'un coiffeur ou « any » */
    stylistId: string
    day: string
    time: string
    customer: Customer
    /** Champ piège invisible : rempli uniquement par les robots */
    website?: string
    /** Développement uniquement : force l'erreur « créneau déjà pris » */
    simulateConflict?: boolean
}

export interface SlotSuggestion {
    day: string
    time: string
    stylistId: string
}

/* ── Catalogue (/api/catalog) ───────────────────────────────── */

export interface CatalogService {
    id: string
    name: string
    detail: string
    duration: number
    price: number | null
    /** Prix « à partir de » (selon la longueur) */
    priceFrom?: boolean
    /** Coiffeurs habilités et réservables */
    stylists: string[]
}

export interface CatalogCategory {
    id: string
    title: string
    note: string
    image: string
    items: CatalogService[]
}

export interface CatalogStylist {
    id: string
    name: string
    image?: string
}

export interface CatalogRules {
    freeCancellationHours: number
    bufferMinutes: number
}

export interface Catalog {
    categories: CatalogCategory[]
    stylists: CatalogStylist[]
    rules: CatalogRules
}

/* ── Erreurs (champ statusMessage des réponses) ─────────────── */

export type BookingErrorCode =
    | 'invalid_request'
    | 'slot_taken'
    | 'not_found'
    | 'too_late'
    | 'not_active'
    | 'too_many_active'
    | 'service_unavailable';
