/*
 * Validation d'une prestation saisie dans l'administration.
 */
export interface ServiceInput {
    categoryId: string
    name: string
    detail: string
    duration: number
    price: number | null
    priceFrom: boolean
    bookableOnline: boolean
    staffIds: string[]
}

export function parseService(body: Record<string, unknown> | undefined): ServiceInput | null {
    if (!body) return null;
    const name = cleanText(body.name, 80);
    const duration = Number(body.duration);
    const price = body.price === null || body.price === '' ? null : Number(body.price);
    const staffIds = Array.isArray(body.staffIds) ? body.staffIds.filter((id): id is string => typeof id === 'string') : [];
    if (!name || typeof body.categoryId !== 'string' || !Number.isInteger(duration) || duration < 5 || duration > 600) return null;
    if (price !== null && (!Number.isFinite(price) || price < 0)) return null;
    return {
        categoryId: body.categoryId,
        name,
        detail: cleanText(body.detail, 160),
        duration,
        price,
        priceFrom: body.priceFrom === true,
        bookableOnline: body.bookableOnline !== false,
        staffIds,
    };
}

/** Remplace les coiffeurs habilités d'une prestation */
export async function setServiceStaff(db: Db, serviceId: string, staffIds: string[]) {
    must(await db.from('service_staff').delete().eq('service_id', serviceId));
    if (staffIds.length) {
        must(await db.from('service_staff').insert(staffIds.map((staffId, position) => ({ service_id: serviceId, staff_id: staffId, position: position + 1 }))));
    }
}

/** Identifiant lisible : « Coupe Ondine » → « coupe-ondine » */
export const slugify = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
