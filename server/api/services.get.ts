/*
 * GET /api/services — carte publique des prestations (page /prestations) : toutes les prestations
 * non archivées, réservables en ligne ou non. Lue au rendu, mise en cache par l'ISR.
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { CatalogCategory } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<CatalogCategory[]> => {
    const db = serverSupabaseServiceRole(event);
    const [categories, services, links] = await Promise.all([
        db.from('service_categories').select('id, title, note, image').order('position'),
        db.from('services').select('id, category_id, name, detail, duration_minutes, price, price_from').eq('archived', false).order('position'),
        db.from('service_staff').select('service_id, staff_id').order('position'),
    ]).then((results) => results.map(must));

    type Service = { id: string, category_id: string, name: string, detail: string, duration_minutes: number, price: number | string | null, price_from: boolean };
    return (categories as { id: string, title: string, note: string, image: string | null }[]).map((category) => ({
        id: category.id,
        title: category.title,
        note: category.note,
        image: category.image ?? '',
        items: (services as Service[]).filter((service) => service.category_id === category.id).map((service) => ({
            id: service.id,
            name: service.name,
            detail: service.detail,
            duration: service.duration_minutes,
            price: service.price === null ? null : Number(service.price),
            priceFrom: service.price_from,
            stylists: (links as { service_id: string, staff_id: string }[]).filter((link) => link.service_id === service.id).map((link) => link.staff_id),
        })),
    })).filter((category) => category.items.length);
});
