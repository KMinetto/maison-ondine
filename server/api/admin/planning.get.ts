/*
 * GET /api/admin/planning?from=AAAA-MM-JJ&days=6 — planning (semaine du lundi au samedi, ou un jour).
 * Rendez-vous non annulés, horaires de chaque membre, fermetures et indicateurs de la période.
 */
import type { Planning, PlanningDay, StaffShift } from '#shared/types/admin';

export default defineEventHandler(async (event): Promise<Planning> => {
    const { db } = await requireStaff(event);
    const query = getQuery(event);
    const days = Math.min(7, Math.max(1, Number(query.days) || 6));
    const from = isIsoDay(query.from) ? query.from : mondayOf(parisToday());
    const to = addIsoDays(from, days - 1);
    const range = parisRange(from, days);
    const previous = parisRange(addIsoDays(from, -7), days);

    const [appointments, previousCount, cancelled, opening, closures, schedules, absences, staff] = await Promise.all([
        db.from('appointments').select(ADMIN_APPOINTMENT_FIELDS)
            .gte('starts_at', range.start).lt('starts_at', range.end).neq('status', 'cancelled').order('starts_at'),
        db.from('appointments').select('id', { count: 'exact', head: true })
            .gte('starts_at', previous.start).lt('starts_at', previous.end).neq('status', 'cancelled'),
        db.from('appointments').select('starts_at, cancelled_at')
            .gte('starts_at', range.start).lt('starts_at', range.end).eq('status', 'cancelled'),
        db.from('opening_hours').select('weekday, opens_at, closes_at'),
        db.from('closures').select('starts_on, ends_on, reason').lte('starts_on', to).gte('ends_on', from),
        db.from('staff_schedules').select('staff_id, weekday, starts_at, ends_at, break_starts_at, break_ends_at'),
        db.from('staff_absences').select('staff_id, starts_on, ends_on').lte('starts_on', to).gte('ends_on', from),
        db.from('staff_members').select('id, bookable'),
    ]);
    for (const result of [appointments, previousCount, cancelled, opening, closures, schedules, absences, staff]) {
        if (result.error) throw dbError(result.error.message);
    }

    type Opening = { weekday: number, opens_at: string, closes_at: string };
    type Schedule = { staff_id: string, weekday: number, starts_at: string, ends_at: string, break_starts_at: string | null, break_ends_at: string | null };
    const hours = opening.data as Opening[];
    const bookable = new Set((staff.data as { id: string, bookable: boolean }[]).filter((row) => row.bookable).map((row) => row.id));
    const minute = (time: string | null) => (time ? clockToMinutes(time) : null);

    const planningDays: PlanningDay[] = [];
    let availableMinutes = 0;
    for (let index = 0; index < days; index++) {
        const day = addIsoDays(from, index);
        const weekday = isoWeekday(day);
        const closure = (closures.data as { starts_on: string, ends_on: string, reason: string }[]).find((row) => row.starts_on <= day && row.ends_on >= day);
        const open = hours.some((row) => row.weekday === weekday) && !closure;
        const absent = new Set((absences.data as { staff_id: string, starts_on: string, ends_on: string }[])
            .filter((row) => row.starts_on <= day && row.ends_on >= day).map((row) => row.staff_id));
        const shifts: StaffShift[] = open
            ? (schedules.data as Schedule[]).filter((row) => row.weekday === weekday && !absent.has(row.staff_id)).map((row) => ({
                staffId: row.staff_id,
                start: clockToMinutes(row.starts_at),
                end: clockToMinutes(row.ends_at),
                breakStart: minute(row.break_starts_at),
                breakEnd: minute(row.break_ends_at),
            }))
            : [];
        for (const shift of shifts) {
            if (bookable.has(shift.staffId)) availableMinutes += shift.end - shift.start - ((shift.breakEnd ?? 0) - (shift.breakStart ?? 0));
        }
        planningDays.push({ day, open, closedReason: closure?.reason ?? (open ? null : 'Salon fermé'), shifts });
    }

    const rows = (appointments.data as unknown as AdminAppointmentRow[]).map(toAdminAppointment);
    const booked = rows.reduce((sum, row) => sum + row.duration, 0);
    const revenue = rows.reduce((sum, row) => sum + (row.price ?? 0), 0);
    const cancellations = cancelled.data as { starts_at: string, cancelled_at: string | null }[];

    return {
        from,
        days: planningDays,
        opensAt: Math.min(...hours.map((row) => clockToMinutes(row.opens_at)), 9 * 60),
        closesAt: Math.max(...hours.map((row) => clockToMinutes(row.closes_at)), 19 * 60),
        appointments: rows,
        kpis: {
            count: rows.length,
            countDelta: rows.length - (previousCount.count ?? 0),
            fillRate: availableMinutes ? Math.round((booked / availableMinutes) * 100) : 0,
            revenue,
            averageTicket: rows.length ? Math.round(revenue / rows.length) : 0,
            cancellations: cancellations.length,
            lateCancellations: cancellations.filter((row) => row.cancelled_at
                && Date.parse(row.starts_at) - Date.parse(row.cancelled_at) < 24 * 3_600_000).length,
        },
    };
});
