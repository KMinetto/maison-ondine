/*
 * Administration (/api/admin). Jours « AAAA-MM-JJ », heures « H:MM », heure de Paris.
 */
import type { BookingStatus } from './booking';

export type StaffRole = 'owner' | 'staff';
export type AppointmentSource = 'online' | 'salon';

export interface AdminStaffSummary {
    id: string
    name: string
    color: string
    bookable: boolean
}

export interface AdminServiceSummary {
    id: string
    name: string
    categoryId: string
    duration: number
    staffIds: string[]
    archived: boolean
}

export interface TeamPresence {
    id: string
    name: string
    color: string
    /** « 9h–19h », ou null : repos ou absence */
    hours: string | null
}

export interface AdminSession {
    role: StaffRole
    name: string
    today: string
    team: TeamPresence[]
    staff: AdminStaffSummary[]
    services: AdminServiceSummary[]
    categories: { id: string, title: string }[]
    slotStep: number
}

export interface AdminAppointment {
    id: string
    token: string
    day: string
    time: string
    endTime: string
    startsAt: string
    duration: number
    customerId: string
    customerName: string
    customerEmail: string
    customerPhone: string
    serviceId: string
    serviceName: string
    categoryId: string
    staffId: string
    staffName: string
    staffColor: string
    status: BookingStatus
    source: AppointmentSource
    price: number | null
    priceFrom: boolean
    customerNote: string
    internalNote: string
    createdAt: string
    cancelledAt: string | null
}

/* ── Planning ─────────────────────────────────────────────── */

export interface StaffShift {
    staffId: string
    /** minutes depuis minuit */
    start: number
    end: number
    breakStart: number | null
    breakEnd: number | null
}

export interface PlanningDay {
    day: string
    open: boolean
    /** Fermeture exceptionnelle ou jour fermé */
    closedReason: string | null
    shifts: StaffShift[]
}

export interface PlanningKpis {
    count: number
    /** Écart avec la semaine précédente */
    countDelta: number
    fillRate: number
    revenue: number
    averageTicket: number
    cancellations: number
    lateCancellations: number
}

export interface Planning {
    from: string
    days: PlanningDay[]
    /** Plage horaire affichée, en minutes */
    opensAt: number
    closesAt: number
    appointments: AdminAppointment[]
    kpis: PlanningKpis
}

/* ── Réservations ─────────────────────────────────────────── */

export type ReservationTab = 'upcoming' | 'pending' | 'completed' | 'cancelled';
export type ReservationPeriod = 'week' | 'month' | 'all';

export interface ReservationList {
    rows: AdminAppointment[]
    total: number
    counts: Record<ReservationTab, number>
    page: number
    pageSize: number
}

export interface AppointmentDraft {
    customerId?: string
    /** Nouveau client saisi au comptoir */
    customer?: { firstName: string, lastName: string, email: string, phone: string }
    serviceId: string
    staffId: string
    day: string
    time: string
    note?: string
}

/* ── Clients ──────────────────────────────────────────────── */

export type CustomerTag = 'regular' | 'new' | 'lapsed' | 'gift';

export interface AdminCustomerRow {
    id: string
    name: string
    email: string
    phone: string
    lastVisit: string | null
    nextVisit: string | null
    /** Prochain rendez-vous annulé sans autre rendez-vous prévu */
    nextCancelled: boolean
    rhythmWeeks: number | null
    tags: CustomerTag[]
    color: string
}

export interface CustomerList {
    rows: AdminCustomerRow[]
    total: number
    counts: Record<'all' | CustomerTag, number>
    page: number
    pageSize: number
}

export interface AdminCustomer {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    since: string
    visits: number
    spent: number
    giftCardBalance: number
    colorFormula: string
    hairType: string
    privateNote: string
    usualStaffId: string | null
    smsReminders: boolean
    emailFollowups: boolean
    newsletter: boolean
    hasAccount: boolean
    recent: { id: string, day: string, serviceName: string, staffName: string, status: BookingStatus }[]
    messages: AdminMessage[]
}

export type MessageChannel = 'email' | 'sms';
export type MessageKind = 'confirmation' | 'moved' | 'reminder' | 'cancellation' | 'contact';

/** E-mail ou SMS envoyé au client (SMS toujours simulés) */
export interface AdminMessage {
    id: string
    sentAt: string
    channel: MessageChannel
    kind: MessageKind
    status: 'sent' | 'simulated' | 'failed'
}

/* ── Prestations ──────────────────────────────────────────── */

export interface AdminService {
    id: string
    categoryId: string
    name: string
    detail: string
    duration: number
    price: number | null
    priceFrom: boolean
    bookableOnline: boolean
    archived: boolean
    position: number
    staffIds: string[]
}

export interface AdminCategory {
    id: string
    title: string
    services: AdminService[]
}

/* ── Équipe ───────────────────────────────────────────────── */

export interface AdminScheduleDay {
    weekday: number
    working: boolean
    start: string
    end: string
    breakStart: string
    breakEnd: string
}

export interface AdminAbsence {
    id: string
    startsOn: string
    endsOn: string
    reason: string
}

export interface AdminMember {
    id: string
    name: string
    fullName: string | null
    role: string
    color: string
    bookable: boolean
    shownOnTeamPage: boolean
    serviceCount: number
    todayHours: string | null
    schedule: AdminScheduleDay[]
    absences: AdminAbsence[]
}

/* ── Réglages ─────────────────────────────────────────────── */

export interface AdminOpeningDay {
    weekday: number
    open: boolean
    opensAt: string
    closesAt: string
}

export interface AdminSettings {
    bufferMinutes: number
    minNoticeMinutes: number
    horizonWeeks: number
    freeCancellationHours: number
    slotStepMinutes: number
    maxActiveAppointments: number
    notifyConfirmation: boolean
    notifySmsReminder: boolean
    notifyCancellation: boolean
    openingHours: AdminOpeningDay[]
    closures: AdminAbsence[]
}
