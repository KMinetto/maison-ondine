/*
 * GET /api/admin/settings — horaires d'ouverture, règles de réservation, notifications, fermetures.
 */
import type { AdminSettings } from '#shared/types/admin';

export default defineEventHandler(async (event): Promise<AdminSettings> => {
    const { db } = await requireStaff(event, ['owner']);
    const [settings, opening, closures] = await Promise.all([
        db.from('settings').select('*').single(),
        db.from('opening_hours').select('*'),
        db.from('closures').select('id, starts_on, ends_on, reason').gte('ends_on', parisToday()).order('starts_on'),
    ]).then((results) => results.map(must));

    const row = settings as Record<string, number | boolean>;
    const hours = opening as { weekday: number, opens_at: string, closes_at: string }[];
    const clock = (time: string) => minutesToClock(clockToMinutes(time));

    return {
        bufferMinutes: row.buffer_minutes as number,
        minNoticeMinutes: row.min_notice_minutes as number,
        horizonWeeks: row.horizon_weeks as number,
        freeCancellationHours: row.free_cancellation_hours as number,
        slotStepMinutes: row.slot_step_minutes as number,
        maxActiveAppointments: row.max_active_appointments as number,
        notifyConfirmation: row.notify_confirmation as boolean,
        notifySmsReminder: row.notify_sms_reminder as boolean,
        notifyCancellation: row.notify_cancellation as boolean,
        notifyTouchUp: row.notify_touch_up as boolean,
        // Lundi → dimanche
        openingHours: [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
            const day = hours.find((item) => item.weekday === weekday);
            return { weekday, open: Boolean(day), opensAt: clock(day?.opens_at ?? '09:00'), closesAt: clock(day?.closes_at ?? '19:00') };
        }),
        closures: (closures as { id: string, starts_on: string, ends_on: string, reason: string }[])
            .map((closure) => ({ id: closure.id, startsOn: closure.starts_on, endsOn: closure.ends_on, reason: closure.reason })),
    };
});
