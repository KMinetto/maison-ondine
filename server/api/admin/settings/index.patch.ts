/*
 * PATCH /api/admin/settings — règles, notifications et horaires d'ouverture (les fermetures ont leurs routes).
 */
import type { AdminSettings } from '#shared/types/admin';

const ALLOWED = {
    bufferMinutes: { column: 'buffer_minutes', values: [0, 15, 30, 45, 60] },
    minNoticeMinutes: { column: 'min_notice_minutes', values: [0, 60, 120, 240, 1440] },
    horizonWeeks: { column: 'horizon_weeks', values: [4, 8, 12, 26] },
    freeCancellationHours: { column: 'free_cancellation_hours', values: [12, 24, 48] },
    slotStepMinutes: { column: 'slot_step_minutes', values: [15, 30] },
} as const;

export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const body = await readBody<Partial<AdminSettings>>(event);
    if (!body) throw bookingError(400, 'invalid_request');

    const update: Record<string, unknown> = {};
    for (const [key, rule] of Object.entries(ALLOWED)) {
        const value = body[key as keyof typeof ALLOWED];
        if (value === undefined) continue;
        if (!(rule.values as readonly number[]).includes(value)) throw bookingError(400, 'invalid_request');
        update[rule.column] = value;
    }
    if (body.maxActiveAppointments !== undefined) {
        if (!Number.isInteger(body.maxActiveAppointments) || body.maxActiveAppointments < 1 || body.maxActiveAppointments > 20) throw bookingError(400, 'invalid_request');
        update.max_active_appointments = body.maxActiveAppointments;
    }
    const flags = { notifyConfirmation: 'notify_confirmation', notifySmsReminder: 'notify_sms_reminder', notifyCancellation: 'notify_cancellation', notifyTouchUp: 'notify_touch_up' } as const;
    for (const [key, column] of Object.entries(flags)) {
        const value = body[key as keyof typeof flags];
        if (typeof value === 'boolean') update[column] = value;
    }

    if (Array.isArray(body.openingHours)) {
        const rows = [];
        for (const day of body.openingHours) {
            if (!day.open) continue;
            if (!Number.isInteger(day.weekday) || day.weekday < 0 || day.weekday > 6 || !isClock(day.opensAt) || !isClock(day.closesAt)
                || clockToMinutes(day.opensAt) >= clockToMinutes(day.closesAt)) throw bookingError(400, 'invalid_request');
            rows.push({ weekday: day.weekday, opens_at: day.opensAt, closes_at: day.closesAt });
        }
        must(await db.from('opening_hours').delete().gte('weekday', 0));
        if (rows.length) must(await db.from('opening_hours').insert(rows));
    }

    if (Object.keys(update).length) must(await db.from('settings').update(update).eq('id', true));
    return { ok: true };
});
