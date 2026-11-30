/*
 * POST /api/admin/services — nouvelle prestation (en fin de catégorie).
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const input = parseService(await readBody(event));
    if (!input) throw bookingError(400, 'invalid_request');

    const last = must(await db.from('services').select('position').eq('category_id', input.categoryId).order('position', { ascending: false }).limit(1)) as { position: number }[];
    let id = slugify(input.name) || 'prestation';
    const taken = must(await db.from('services').select('id').like('id', `${id}%`)) as { id: string }[];
    if (taken.some((row) => row.id === id)) id = `${id}-${taken.length + 1}`;

    must(await db.from('services').insert({
        id,
        category_id: input.categoryId,
        name: input.name,
        detail: input.detail,
        duration_minutes: input.duration,
        price: input.price,
        price_from: input.priceFrom,
        bookable_online: input.bookableOnline,
        position: (last[0]?.position ?? 0) + 1,
    }));
    await setServiceStaff(db, id, input.staffIds);
    setResponseStatus(event, 201);
    return { id };
});
