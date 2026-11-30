/*
 * Réservation — implémentation SIMULÉE (lot 3).
 *
 * Toutes les fonctions sont asynchrones et ont la forme de la future API du lot 4
 * (server/api + Supabase) : il suffira de remplacer leur corps par des appels $fetch.
 *
 * Simulation :
 * - créneaux déjà pris tirés au hasard, mais toujours identiques pour un coiffeur et un jour ;
 * - rendez-vous créés conservés dans le navigateur (localStorage) ;
 * - `simulateConflict: true` force l'erreur « créneau déjà pris » (?simuler=conflit dans le tunnel).
 */
import { ANY_STYLIST, bookingRules, schedules } from '~/data/booking';
import { bookableTeam } from '~/data/equipe';
import { getPrestation } from '~/data/prestations';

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

export interface Booking {
    token: string
    prestationId: string
    stylistId: string
    day: string
    time: string
    customer: Customer
    status: 'confirmee' | 'annulee'
    createdAt: string
}

export interface BookingRequest {
    prestationId: string
    /** id d'un coiffeur ou « any » */
    stylistId: string
    day: string
    time: string
    customer: Customer
    simulateConflict?: boolean
}

export interface SlotSuggestion {
    day: string
    time: string
    stylistId: string
}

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

/* ── Stockage local ─────────────────────────────────────────── */

const STORAGE_KEY = 'ondine-reservations';

interface Store {
    bookings: Booking[]
    /** Créneaux « pris par quelqu'un d'autre » (conflits simulés) */
    taken: { stylistId: string, day: string, time: string, duration: number }[]
}

function readStore(): Store {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as Store;
    } catch { /* stockage indisponible */ }
    return { bookings: [], taken: [] };
}

function writeStore(store: Store) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch { /* stockage indisponible : la réservation reste en mémoire */ }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* ── Occupation simulée ─────────────────────────────────────── */

/* Générateur pseudo-aléatoire déterministe (mulberry32) */
function seeded(text: string) {
    let seed = 0;
    for (const char of text) seed = (Math.imul(31, seed) + char.charCodeAt(0)) | 0;
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
    };
}

interface Busy { start: number, end: number, token?: string }

function worksOn(stylistId: string, day: string) {
    const schedule = schedules[stylistId];
    return !!schedule && schedule.days.includes(fromIsoDay(day).getDay());
}

function busyBlocks(stylistId: string, day: string, store: Store): Busy[] {
    const schedule = schedules[stylistId];
    if (!schedule || !worksOn(stylistId, day)) return [];

    const random = seeded(`${stylistId}-${day}`);
    const open = toMinutes(schedule.start);
    const close = toMinutes(schedule.end);
    const durations = [45, 60, 75, 90, 120];
    const blocks: Busy[] = [];

    /* 0 à 2 rendez-vous déjà pris par jour et par coiffeur */
    const count = Math.floor(random() * 3);
    for (let i = 0; i < count; i++) {
        const duration = durations[Math.floor(random() * durations.length)]!;
        const latest = close - duration;
        if (latest <= open) continue;
        const start = open + Math.floor((random() * (latest - open)) / 15) * 15;
        const block = { start, end: start + duration };
        if (!blocks.some((other) => block.start < other.end && other.start < block.end)) blocks.push(block);
    }

    for (const booking of store.bookings) {
        if (booking.status !== 'confirmee' || booking.stylistId !== stylistId || booking.day !== day) continue;
        const start = toMinutes(booking.time);
        blocks.push({ start, end: start + getPrestation(booking.prestationId).duration, token: booking.token });
    }

    for (const taken of store.taken) {
        if (taken.stylistId !== stylistId || taken.day !== day) continue;
        const start = toMinutes(taken.time);
        blocks.push({ start, end: start + taken.duration });
    }

    return blocks;
}

/** Créneau proposable (horaires, pause, délais), sans tenir compte des autres clients */
function isOffered(stylistId: string, day: string, start: number, duration: number) {
    const schedule = schedules[stylistId];
    if (!schedule || !worksOn(stylistId, day)) return false;

    const end = start + duration;
    if (start < toMinutes(schedule.start) || end > toMinutes(schedule.end)) return false;
    if (start > toMinutes(bookingRules.lastStart)) return false;
    if (start < toMinutes(schedule.breakEnd) && toMinutes(schedule.breakStart) < end) return false;

    const earliest = Date.now() + bookingRules.minNoticeMinutes * 60_000;
    return atTime(day, fromMinutes(start)).getTime() >= earliest;
}

function isFree(stylistId: string, day: string, start: number, duration: number, store: Store, ignoreToken?: string) {
    const { bufferMinutes } = bookingRules;
    return busyBlocks(stylistId, day, store)
        .filter((block) => !ignoreToken || block.token !== ignoreToken)
        .every((block) => start >= block.end + bufferMinutes || start + duration + bufferMinutes <= block.start);
}

function qualifiedStylists(prestationId: string, stylistId: string) {
    const allowed = getPrestation(prestationId).stylists.filter((id) => bookableTeam.some((member) => member.id === id));
    return stylistId === ANY_STYLIST ? allowed : allowed.filter((id) => id === stylistId);
}

function slotsFor(prestationId: string, stylistId: string, day: string, store: Store, ignoreToken?: string): Slot[] {
    const { duration } = getPrestation(prestationId);
    const candidates = qualifiedStylists(prestationId, stylistId);
    const first = Math.min(...Object.values(schedules).map((schedule) => toMinutes(schedule.start)));
    const last = toMinutes(bookingRules.lastStart);
    const slots: Slot[] = [];

    for (let start = first; start <= last; start += bookingRules.slotStepMinutes) {
        const offeredBy = candidates.filter((id) => isOffered(id, day, start, duration));
        if (!offeredBy.length) continue;
        const freeWith = offeredBy.find((id) => isFree(id, day, start, duration, store, ignoreToken));
        slots.push({ time: fromMinutes(start), free: !!freeWith, stylistId: freeWith });
    }
    return slots;
}

function horizonEnd() {
    return addDays(toIsoDay(new Date()), bookingRules.horizonWeeks * 7);
}

function nextDays(from: string, count: number, prestationId: string, stylistId: string) {
    const candidates = qualifiedStylists(prestationId, stylistId);
    const days: string[] = [];
    const end = horizonEnd();
    for (let day = from; days.length < count && day <= end; day = addDays(day, 1)) {
        if (candidates.some((id) => worksOn(id, day))) days.push(day);
    }
    return days;
}

function suggestionsAfter(request: { prestationId: string, stylistId: string, day: string, time: string }, store: Store, count = 3) {
    const suggestions: SlotSuggestion[] = [];
    const end = horizonEnd();
    for (let day = request.day; suggestions.length < count && day <= end; day = addDays(day, 1)) {
        const all = qualifiedStylists(request.prestationId, ANY_STYLIST);
        const { duration } = getPrestation(request.prestationId);
        const found: SlotSuggestion[] = [];
        for (const stylistId of all) {
            for (const slot of slotsFor(request.prestationId, stylistId, day, store)) {
                if (!slot.free) continue;
                if (day === request.day && toMinutes(slot.time) <= toMinutes(request.time)) continue;
                if (!isFree(stylistId, day, toMinutes(slot.time), duration, store)) continue;
                found.push({ day, time: slot.time, stylistId });
            }
        }
        found.sort((a, b) => toMinutes(a.time) - toMinutes(b.time) || a.stylistId.localeCompare(b.stylistId));
        suggestions.push(...found.slice(0, count - suggestions.length));
    }
    return suggestions;
}

function newToken() {
    const alphabet = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const values = crypto.getRandomValues(new Uint8Array(10));
    return Array.from(values, (value) => alphabet[value % alphabet.length]).join('');
}

/* ── API publique ───────────────────────────────────────────── */

export function useBooking() {
    /** Disponibilités sur `count` jours d'ouverture à partir de `from` */
    async function getDisponibilites(prestationId: string, stylistId: string, from: string, count = 7, ignoreToken?: string): Promise<DayAvailability[]> {
        await wait(150);
        const store = readStore();
        const today = toIsoDay(new Date());
        const start = from < today ? today : from;
        return nextDays(start, count, prestationId, stylistId).map((day) => {
            const slots = slotsFor(prestationId, stylistId, day, store, ignoreToken);
            return { day, slots, freeCount: slots.filter((slot) => slot.free).length };
        });
    }

    /** Premier jour avec au moins un créneau libre */
    async function getPremierJourLibre(prestationId: string, stylistId: string) {
        const store = readStore();
        const end = horizonEnd();
        for (let day = toIsoDay(new Date()); day <= end; day = addDays(day, 1)) {
            if (slotsFor(prestationId, stylistId, day, store).some((slot) => slot.free)) return day;
        }
        return toIsoDay(new Date());
    }

    async function reserver(request: BookingRequest): Promise<Booking> {
        await wait(700);
        const store = readStore();
        const { duration } = getPrestation(request.prestationId);
        const start = toMinutes(request.time);

        const stylistId = request.stylistId === ANY_STYLIST
            ? qualifiedStylists(request.prestationId, ANY_STYLIST).find((id) => isOffered(id, request.day, start, duration) && isFree(id, request.day, start, duration, store))
            : request.stylistId;

        const free = !!stylistId && isOffered(stylistId, request.day, start, duration) && isFree(stylistId, request.day, start, duration, store);

        if (!free || request.simulateConflict) {
            if (request.simulateConflict && stylistId) {
                store.taken.push({ stylistId, day: request.day, time: request.time, duration });
                writeStore(store);
            }
            throw new BookingConflictError(suggestionsAfter(request, store));
        }

        const booking: Booking = {
            token: newToken(),
            prestationId: request.prestationId,
            stylistId: stylistId!,
            day: request.day,
            time: request.time,
            customer: request.customer,
            status: 'confirmee',
            createdAt: new Date().toISOString(),
        };
        store.bookings.push(booking);
        writeStore(store);
        return booking;
    }

    async function getRendezVous(token: string): Promise<Booking> {
        await wait(150);
        const booking = readStore().bookings.find((item) => item.token === token);
        if (!booking) throw new BookingNotFoundError();
        return booking;
    }

    async function deplacer(token: string, day: string, time: string): Promise<Booking> {
        await wait(600);
        const store = readStore();
        const booking = store.bookings.find((item) => item.token === token);
        if (!booking) throw new BookingNotFoundError();

        const { duration } = getPrestation(booking.prestationId);
        const start = toMinutes(time);
        if (!isOffered(booking.stylistId, day, start, duration) || !isFree(booking.stylistId, day, start, duration, store, token)) {
            throw new BookingConflictError(suggestionsAfter({ ...booking, day, time }, store));
        }

        booking.day = day;
        booking.time = time;
        writeStore(store);
        return booking;
    }

    async function annuler(token: string): Promise<Booking> {
        await wait(500);
        const store = readStore();
        const booking = store.bookings.find((item) => item.token === token);
        if (!booking) throw new BookingNotFoundError();
        booking.status = 'annulee';
        writeStore(store);
        return booking;
    }

    return { getDisponibilites, getPremierJourLibre, reserver, getRendezVous, deplacer, annuler };
}
