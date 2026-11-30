/*
 * Calcul des créneaux disponibles (reprise de la simulation du lot 3, sur les vraies données).
 *
 * Un créneau est proposé à un coiffeur si :
 * - le salon est ouvert ce jour-là (horaires d'ouverture, fermetures exceptionnelles) ;
 * - le coiffeur travaille ce jour-là et n'est pas absent ;
 * - la prestation tient dans ses horaires, hors pause, et commence au plus tard à la dernière heure de début ;
 * - le délai minimum avant rendez-vous est respecté.
 * Il est libre si la prestation et le battement ne chevauchent aucun rendez-vous actif du coiffeur.
 */
import type { H3Event } from 'h3';
import { serverSupabaseServiceRole } from '#supabase/server';
import { ANY_STYLIST, type DayAvailability, type Slot, type SlotSuggestion } from '#shared/types/booking';

interface SettingsRow {
    buffer_minutes: number
    min_notice_minutes: number
    horizon_weeks: number
    slot_step_minutes: number
    free_cancellation_hours: number
    last_start: string
    max_active_appointments: number
}

export interface Rules {
    bufferMinutes: number
    minNoticeMinutes: number
    horizonWeeks: number
    slotStepMinutes: number
    freeCancellationHours: number
    lastStart: number
}

interface WorkDay {
    start: number
    end: number
    breakStart: number | null
    breakEnd: number | null
}

interface Busy {
    staffId: string
    start: number
    end: number
    token: string
}

export interface Agenda {
    rules: Rules
    serviceId: string
    duration: number
    /** Coiffeurs habilités et réservables, dans l'ordre d'affichage */
    qualified: string[]
    schedules: Map<string, Map<number, WorkDay>>
    opening: Map<number, { opens: number, closes: number }>
    absences: { staffId: string, from: string, to: string }[]
    closures: { from: string, to: string }[]
    busy: Busy[]
    today: string
    horizonEnd: string
    now: number
}

export function bookingError(statusCode: number, code: string, data?: Record<string, unknown>) {
    return createError({ statusCode, statusMessage: code, data });
}

export function toRules(row: SettingsRow): Rules {
    return {
        bufferMinutes: row.buffer_minutes,
        minNoticeMinutes: row.min_notice_minutes,
        horizonWeeks: row.horizon_weeks,
        slotStepMinutes: row.slot_step_minutes,
        freeCancellationHours: row.free_cancellation_hours,
        lastStart: clockToMinutes(row.last_start),
    };
}

export async function loadRules(event: H3Event) {
    const db = serverSupabaseServiceRole(event);
    const { data, error } = await db.from('settings').select('*').single();
    if (error || !data) throw createError({ statusCode: 500, statusMessage: 'settings_missing' });
    return toRules(data as SettingsRow);
}

/** Charge tout ce qu'il faut pour calculer les créneaux d'une prestation, d'aujourd'hui à l'horizon */
export async function loadAgenda(event: H3Event, serviceId: string): Promise<Agenda> {
    const db = serverSupabaseServiceRole(event);
    const today = parisToday();

    const [settings, service, links, opening, closures] = await Promise.all([
        db.from('settings').select('*').single(),
        db.from('services').select('id, duration_minutes').eq('id', serviceId).eq('bookable_online', true).eq('archived', false).maybeSingle(),
        db.from('service_staff').select('staff_id, position, staff:staff_members!inner(bookable)').eq('service_id', serviceId).eq('staff.bookable', true).order('position'),
        db.from('opening_hours').select('*'),
        db.from('closures').select('starts_on, ends_on').gte('ends_on', today),
    ]);

    for (const result of [settings, service, links, opening, closures]) {
        if (result.error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: result.error.message });
    }
    if (!service.data) throw bookingError(404, 'service_unavailable');

    const rules = toRules(settings.data as SettingsRow);
    const horizonEnd = addIsoDays(today, rules.horizonWeeks * 7);
    const qualified = (links.data as { staff_id: string }[]).map((link) => link.staff_id);

    const [schedules, absences, appointments] = await Promise.all([
        db.from('staff_schedules').select('*').in('staff_id', qualified),
        db.from('staff_absences').select('staff_id, starts_on, ends_on').in('staff_id', qualified).gte('ends_on', today).lte('starts_on', horizonEnd),
        db.from('appointments').select('staff_id, starts_at, blocked_until, token')
            .in('staff_id', qualified)
            .in('status', ['pending', 'confirmed'])
            .gte('blocked_until', parisInstant(today, 0).toISOString())
            .lte('starts_at', parisInstant(addIsoDays(horizonEnd, 1), 0).toISOString()),
    ]);

    for (const result of [schedules, absences, appointments]) {
        if (result.error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: result.error.message });
    }

    const scheduleMap = new Map<string, Map<number, WorkDay>>();
    for (const row of schedules.data as { staff_id: string, weekday: number, starts_at: string, ends_at: string, break_starts_at: string | null, break_ends_at: string | null }[]) {
        if (!scheduleMap.has(row.staff_id)) scheduleMap.set(row.staff_id, new Map());
        scheduleMap.get(row.staff_id)!.set(row.weekday, {
            start: clockToMinutes(row.starts_at),
            end: clockToMinutes(row.ends_at),
            breakStart: row.break_starts_at ? clockToMinutes(row.break_starts_at) : null,
            breakEnd: row.break_ends_at ? clockToMinutes(row.break_ends_at) : null,
        });
    }

    return {
        rules,
        serviceId,
        duration: (service.data as { duration_minutes: number }).duration_minutes,
        qualified,
        schedules: scheduleMap,
        opening: new Map((opening.data as { weekday: number, opens_at: string, closes_at: string }[])
            .map((row) => [row.weekday, { opens: clockToMinutes(row.opens_at), closes: clockToMinutes(row.closes_at) }])),
        absences: (absences.data as { staff_id: string, starts_on: string, ends_on: string }[])
            .map((row) => ({ staffId: row.staff_id, from: row.starts_on, to: row.ends_on })),
        closures: (closures.data as { starts_on: string, ends_on: string }[]).map((row) => ({ from: row.starts_on, to: row.ends_on })),
        busy: (appointments.data as { staff_id: string, starts_at: string, blocked_until: string, token: string }[])
            .map((row) => ({ staffId: row.staff_id, start: Date.parse(row.starts_at), end: Date.parse(row.blocked_until), token: row.token })),
        today,
        horizonEnd,
        now: Date.now(),
    };
}

/** Coiffeurs à considérer pour une demande (« Peu importe » = tous les habilités) */
export function candidatesFor(agenda: Agenda, stylistId: string) {
    return stylistId === ANY_STYLIST ? agenda.qualified : agenda.qualified.filter((id) => id === stylistId);
}

function workDay(agenda: Agenda, staffId: string, day: string) {
    const weekday = isoWeekday(day);
    if (day < agenda.today || day > agenda.horizonEnd) return null;
    if (!agenda.opening.has(weekday)) return null;
    if (agenda.closures.some((closure) => closure.from <= day && day <= closure.to)) return null;
    if (agenda.absences.some((absence) => absence.staffId === staffId && absence.from <= day && day <= absence.to)) return null;
    return agenda.schedules.get(staffId)?.get(weekday) ?? null;
}

/** Créneau proposable (horaires, pause, délais), sans tenir compte des autres clients */
export function isOffered(agenda: Agenda, staffId: string, day: string, start: number) {
    const work = workDay(agenda, staffId, day);
    if (!work) return false;
    const opening = agenda.opening.get(isoWeekday(day))!;
    const end = start + agenda.duration;

    if (start < Math.max(work.start, opening.opens) || end > Math.min(work.end, opening.closes)) return false;
    if (start > agenda.rules.lastStart) return false;
    if (work.breakStart !== null && work.breakEnd !== null && start < work.breakEnd && work.breakStart < end) return false;

    return parisInstant(day, start).getTime() >= agenda.now + agenda.rules.minNoticeMinutes * 60_000;
}

/** Aucun chevauchement avec un rendez-vous actif, battement compris (même règle que la contrainte SQL) */
export function isFree(agenda: Agenda, staffId: string, day: string, start: number, ignoreToken?: string) {
    const from = parisInstant(day, start).getTime();
    const to = from + (agenda.duration + agenda.rules.bufferMinutes) * 60_000;
    return agenda.busy
        .filter((block) => block.staffId === staffId && (!ignoreToken || block.token !== ignoreToken))
        .every((block) => to <= block.start || from >= block.end);
}

export function slotsFor(agenda: Agenda, staffIds: string[], day: string, ignoreToken?: string): Slot[] {
    const starts = staffIds.map((id) => workDay(agenda, id, day)?.start).filter((value): value is number => value !== undefined);
    if (!starts.length) return [];

    const slots: Slot[] = [];
    for (let start = Math.min(...starts); start <= agenda.rules.lastStart; start += agenda.rules.slotStepMinutes) {
        const offeredBy = staffIds.filter((id) => isOffered(agenda, id, day, start));
        if (!offeredBy.length) continue;
        const freeWith = offeredBy.find((id) => isFree(agenda, id, day, start, ignoreToken));
        slots.push({ time: minutesToClock(start), free: !!freeWith, stylistId: freeWith });
    }
    return slots;
}

/** Les `count` prochains jours où au moins un candidat travaille */
export function availability(agenda: Agenda, staffIds: string[], from: string, count: number, ignoreToken?: string): DayAvailability[] {
    const result: DayAvailability[] = [];
    for (let day = from < agenda.today ? agenda.today : from; result.length < count && day <= agenda.horizonEnd; day = addIsoDays(day, 1)) {
        if (!staffIds.some((id) => workDay(agenda, id, day))) continue;
        const slots = slotsFor(agenda, staffIds, day, ignoreToken);
        result.push({ day, slots, freeCount: slots.filter((slot) => slot.free).length });
    }
    return result;
}

export function firstFreeDay(agenda: Agenda, staffIds: string[]) {
    for (let day = agenda.today; day <= agenda.horizonEnd; day = addIsoDays(day, 1)) {
        if (slotsFor(agenda, staffIds, day).some((slot) => slot.free)) return day;
    }
    return agenda.today;
}

/** Les créneaux libres les plus proches après celui demandé (par défaut, tous coiffeurs habilités confondus) */
export function suggestionsAfter(agenda: Agenda, day: string, start: number, staffIds = agenda.qualified, ignoreToken?: string, count = 3): SlotSuggestion[] {
    const suggestions: SlotSuggestion[] = [];
    for (let current = day; suggestions.length < count && current <= agenda.horizonEnd; current = addIsoDays(current, 1)) {
        const found: SlotSuggestion[] = [];
        for (const staffId of staffIds) {
            for (const slot of slotsFor(agenda, [staffId], current, ignoreToken)) {
                if (!slot.free) continue;
                if (current === day && clockToMinutes(slot.time) <= start) continue;
                found.push({ day: current, time: slot.time, stylistId: staffId });
            }
        }
        found.sort((a, b) => clockToMinutes(a.time) - clockToMinutes(b.time) || agenda.qualified.indexOf(a.stylistId) - agenda.qualified.indexOf(b.stylistId));
        suggestions.push(...found.slice(0, count - suggestions.length));
    }
    return suggestions;
}
