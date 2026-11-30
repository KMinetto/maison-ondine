/*
 * GET /api/admin/services — prestations par catégorie, archivées comprises (maquette Admin-prestations).
 */
import type { AdminCategory } from '#shared/types/admin';

export default defineEventHandler(async (event): Promise<AdminCategory[]> => {
    const { db } = await requireStaff(event, ['owner']);
    const [categories, services, links] = await Promise.all([
        db.from('service_categories').select('id, title').order('position'),
        db.from('services').select('*').order('position'),
        db.from('service_staff').select('service_id, staff_id').order('position'),
    ]).then((results) => results.map(must));

    type Service = { id: string, category_id: string, name: string, detail: string, duration_minutes: number, price: number | string | null, price_from: boolean, bookable_online: boolean, archived: boolean, position: number };
    const staffOf = (id: string) => (links as { service_id: string, staff_id: string }[]).filter((link) => link.service_id === id).map((link) => link.staff_id);

    return (categories as { id: string, title: string }[]).map((category) => ({
        id: category.id,
        title: category.title,
        services: (services as Service[]).filter((service) => service.category_id === category.id).map((service) => ({
            id: service.id,
            categoryId: service.category_id,
            name: service.name,
            detail: service.detail,
            duration: service.duration_minutes,
            price: service.price === null ? null : Number(service.price),
            priceFrom: service.price_from,
            bookableOnline: service.bookable_online,
            archived: service.archived,
            position: service.position,
            staffIds: staffOf(service.id),
        })),
    }));
});
