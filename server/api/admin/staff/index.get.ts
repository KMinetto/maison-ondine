/*
 * GET /api/admin/staff — équipe : horaires hebdomadaires, absences à venir, prestations (maquette Admin-equipe).
 */
import type { AdminMember } from '#shared/types/admin';

const clock = (time: string | null) => (time ? minutesToClock(clockToMinutes(time)) : '');

export default defineEventHandler(async (event): Promise<AdminMember[]> => {
    const { db } = await requireStaff(event, ['owner']);
    const today = parisToday();
    const [members, schedules, absences, links] = await Promise.all([
        db.from('staff_members').select('*').order('position'),
        db.from('staff_schedules').select('*'),
        db.from('staff_absences').select('id, staff_id, starts_on, ends_on, reason').gte('ends_on', today).order('starts_on'),
        db.from('service_staff').select('staff_id, service:services!inner(archived)').eq('service.archived', false),
    ]).then((results) => results.map(must));

    type Member = { id: string, name: string, full_name: string | null, role: string, color: string, bookable: boolean, shown_on_team_page: boolean };
    type Schedule = { staff_id: string, weekday: number, starts_at: string, ends_at: string, break_starts_at: string | null, break_ends_at: string | null };
    type Absence = { id: string, staff_id: string, starts_on: string, ends_on: string, reason: string };
    const weekday = isoWeekday(today);

    return (members as Member[]).map((member) => {
        const own = (schedules as Schedule[]).filter((row) => row.staff_id === member.id);
        const absentToday = (absences as Absence[]).some((row) => row.staff_id === member.id && row.starts_on <= today);
        const todayShift = own.find((row) => row.weekday === weekday);
        return {
            id: member.id,
            name: member.name,
            fullName: member.full_name,
            role: member.role,
            color: member.color,
            bookable: member.bookable,
            shownOnTeamPage: member.shown_on_team_page,
            serviceCount: (links as { staff_id: string }[]).filter((link) => link.staff_id === member.id).length,
            todayHours: todayShift && !absentToday ? hoursLabel(todayShift.starts_at, todayShift.ends_at) : null,
            // Lundi → dimanche
            schedule: [1, 2, 3, 4, 5, 6, 0].map((day) => {
                const row = own.find((item) => item.weekday === day);
                return {
                    weekday: day,
                    working: Boolean(row),
                    start: clock(row?.starts_at ?? '09:00'),
                    end: clock(row?.ends_at ?? '19:00'),
                    breakStart: clock(row?.break_starts_at ?? null),
                    breakEnd: clock(row?.break_ends_at ?? null),
                };
            }),
            absences: (absences as Absence[]).filter((row) => row.staff_id === member.id)
                .map((row) => ({ id: row.id, startsOn: row.starts_on, endsOn: row.ends_on, reason: row.reason })),
        };
    });
});
