/*
 * Espace client (/api/account). Jours « AAAA-MM-JJ » et heures « H:MM », heure de Paris.
 */
import type { BookingStatus } from './booking';

export interface AccountAppointment {
    token: string
    day: string
    time: string
    /** Instant ISO du début, pour le fichier calendrier */
    startsAt: string
    serviceId: string
    serviceName: string
    duration: number
    stylistId: string
    stylistName: string
    price: number | null
    priceFrom: boolean
    status: BookingStatus
    /** Déplacement et annulation encore possibles en ligne */
    canChange: boolean
}

export interface HairProfile {
    usualStylist: string | null
    colorFormula: string
    hairType: string
    /** Intervalle moyen entre deux visites, en semaines */
    averageWeeks: number | null
    lastVisit: string | null
}

export interface AccountPreferences {
    emailConfirmations: boolean
    smsReminders: boolean
    emailFollowups: boolean
    newsletter: boolean
    /** id d'un coiffeur ou null pour « Peu importe » */
    preferredStylistId: string | null
}

export interface TouchUpSuggestion {
    serviceId: string
    serviceName: string
    stylistId: string | null
    /** Date conseillée d'après le rythme habituel */
    day: string
}

export interface Account {
    firstName: string
    lastName: string
    email: string
    phone: string
    updatedAt: string
    customerSince: string
    hair: HairProfile
    preferences: AccountPreferences
    giftCardBalance: number
    upcoming: AccountAppointment[]
    history: AccountAppointment[]
    /** Rendez-vous honorés (historique hors annulations) */
    visitCount: number
    touchUp: TouchUpSuggestion | null
    /** Accès à l'administration */
    role: 'owner' | 'staff' | null
}

export interface AccountIdentityUpdate {
    firstName: string
    lastName: string
    phone: string
}
