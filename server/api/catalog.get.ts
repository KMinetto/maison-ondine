/*
 * Catalogue du tunnel : prestations réservables en ligne, coiffeurs habilités, règles utiles à l'affichage.
 */
import { serverSupabaseServiceRole } from '#supabase/server';
import type { Catalog, CatalogCategory } from '#shared/types/booking';

interface ServiceRow {
    id: string
    category_id: string
    name: string
    detail: string
    duration_minutes: number
    price: number | null
    price_from: boolean
    links: { staff_id: string, position: number, staff: { bookable: boolean } | null }[]
}

export default defineEventHandler(async (event): Promise<Catalog> => {
    const db = serverSupabaseServiceRole(event);

    const [categories, services, staff, rules] = await Promise.all([
        db.from('service_categories').select('id, title, note, image').order('position'),
        db.from('services')
            .select('id, category_id, name, detail, duration_minutes, price, price_from, links:service_staff(staff_id, position, staff:staff_members(bookable))')
            .eq('bookable_online', true)
            .eq('archived', false)
            .order('position'),
        db.from('staff_members').select('id, name, image').eq('bookable', true).order('position'),
        loadRules(event),
    ]);

    for (const result of [categories, services, staff]) {
        if (result.error) throw createError({ statusCode: 500, statusMessage: 'database_error', message: result.error.message });
    }

    const byCategory = new Map<string, CatalogCategory>(
        (categories.data as { id: string, title: string, note: string, image: string | null }[])
            .map((row) => [row.id, { id: row.id, title: row.title, note: row.note, image: row.image ?? '', items: [] }]),
    );

    for (const row of services.data as unknown as ServiceRow[]) {
        const stylists = row.links
            .filter((link) => link.staff?.bookable)
            .sort((a, b) => a.position - b.position)
            .map((link) => link.staff_id);
        if (!stylists.length) continue;
        byCategory.get(row.category_id)?.items.push({
            id: row.id,
            name: row.name,
            detail: row.detail,
            duration: row.duration_minutes,
            price: row.price === null ? null : Number(row.price),
            priceFrom: row.price_from || undefined,
            stylists,
        });
    }

    setHeader(event, 'cache-control', 'no-store');
    return {
        categories: [...byCategory.values()].filter((category) => category.items.length),
        stylists: (staff.data as { id: string, name: string, image: string | null }[])
            .map((row) => ({ id: row.id, name: row.name, image: row.image ?? undefined })),
        rules: { freeCancellationHours: rules.freeCancellationHours, bufferMinutes: rules.bufferMinutes },
    };
});
