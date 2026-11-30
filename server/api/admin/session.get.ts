/*
 * GET /api/admin/session — rôle, équipe présente aujourd'hui, listes de référence (filtres, formulaires).
 */
import type { AdminSession } from '#shared/types/admin';

export default defineEventHandler(async (event): Promise<AdminSession> => {
    const { db, user, role, staffId } = await requireStaff(event);
    const today = parisToday();
    const weekday = isoWeekday(today);

    const [staff, schedules, absences, closures, opening, services, links, categories, settings] = await Promise.all([
        db.from('staff_members').select('id, name, color, bookable').order('position'),
        db.from('staff_schedules').select('staff_id, starts_at, ends_at').eq('weekday', weekday),
        db.from('staff_absences').select('staff_id').lte('starts_on', today).gte('ends_on', today),
        db.from('closures').select('id').lte('starts_on', today).gte('ends_on', today),
        db.from('opening_hours').select('weekday').eq('weekday', weekday),
        db.from('services').select('id, name, category_id, duration_minutes, archived').order('position'),
        db.from('service_staff').select('service_id, staff_id').order('position'),
        db.from('service_categories').select('id, title').order('position'),
        db.from('settings').select('slot_step_minutes').single(),
    ]).then((results) => results.map(must));

    type Staff = { id: string, name: string, color: string, bookable: boolean };
    const members = staff as Staff[];
    const absent = new Set((absences as { staff_id: string }[]).map((row) => row.staff_id));
    const salonOpen = (opening as unknown[]).length > 0 && (closures as unknown[]).length === 0;
    const shifts = new Map((schedules as { staff_id: string, starts_at: string, ends_at: string }[]).map((row) => [row.staff_id, row]));
    const self = members.find((member) => member.id === staffId);

    return {
        role,
        name: self?.name ?? (user.email as string | undefined) ?? '',
        today,
        team: members.filter((member) => member.bookable).map((member) => {
            const shift = shifts.get(member.id);
            return {
                id: member.id,
                name: member.name,
                color: member.color,
                hours: salonOpen && shift && !absent.has(member.id) ? hoursLabel(shift.starts_at, shift.ends_at) : null,
            };
        }),
        staff: members.map(({ id, name, color, bookable }) => ({ id, name, color, bookable })),
        services: (services as { id: string, name: string, category_id: string, duration_minutes: number, archived: boolean }[]).map((service) => ({
            id: service.id,
            name: service.name,
            categoryId: service.category_id,
            duration: service.duration_minutes,
            archived: service.archived,
            staffIds: (links as { service_id: string, staff_id: string }[]).filter((link) => link.service_id === service.id).map((link) => link.staff_id),
        })),
        categories: categories as { id: string, title: string }[],
        slotStep: (settings as { slot_step_minutes: number }).slot_step_minutes,
    };
});
