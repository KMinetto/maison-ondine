/*
 * PATCH /api/admin/staff/:id — fiche du membre et horaires hebdomadaires.
 */
import type { AdminScheduleDay } from '#shared/types/admin';

const COLOR = /^#[0-9a-f]{6}$/i;

export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const id = getRouterParam(event, 'id');
    const body = await readBody<Record<string, unknown>>(event);
    if (!id || !body) throw bookingError(400, 'invalid_request');

    const update: Record<string, unknown> = {};
    if (typeof body.name === 'string') update.name = cleanText(body.name, 60);
    if (typeof body.fullName === 'string') update.full_name = cleanText(body.fullName, 120) || null;
    if (typeof body.role === 'string') update.role = cleanText(body.role, 80);
    if (typeof body.color === 'string' && COLOR.test(body.color)) update.color = body.color;
    if (typeof body.bookable === 'boolean') update.bookable = body.bookable;
    if (typeof body.shownOnTeamPage === 'boolean') update.shown_on_team_page = body.shownOnTeamPage;
    if (update.name === '') throw bookingError(400, 'invalid_request');
    if (Object.keys(update).length) must(await db.from('staff_members').update(update).eq('id', id));

    if (Array.isArray(body.schedule)) {
        const rows = [];
        for (const day of body.schedule as Partial<AdminScheduleDay>[]) {
            if (!day.working) continue;
            if (typeof day.weekday !== 'number' || day.weekday < 0 || day.weekday > 6 || !isClock(day.start) || !isClock(day.end)) throw bookingError(400, 'invalid_request');
            const start = clockToMinutes(day.start);
            const end = clockToMinutes(day.end);
            const hasBreak = isClock(day.breakStart) && isClock(day.breakEnd);
            if (start >= end) throw bookingError(400, 'invalid_request');
            if (hasBreak) {
                const breakStart = clockToMinutes(day.breakStart!);
                const breakEnd = clockToMinutes(day.breakEnd!);
                if (breakStart < start || breakStart >= breakEnd || breakEnd > end) throw bookingError(400, 'invalid_request');
            }
            rows.push({
                staff_id: id,
                weekday: day.weekday,
                starts_at: day.start,
                ends_at: day.end,
                break_starts_at: hasBreak ? day.breakStart : null,
                break_ends_at: hasBreak ? day.breakEnd : null,
            });
        }
        must(await db.from('staff_schedules').delete().eq('staff_id', id));
        if (rows.length) must(await db.from('staff_schedules').insert(rows));
    }
    return { ok: true };
});
