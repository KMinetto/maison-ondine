/*
 * POST /api/admin/staff — nouveau membre (non réservable tant que ses horaires ne sont pas saisis).
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    const body = await readBody<Record<string, unknown>>(event);
    const name = cleanText(body?.name, 60);
    if (!name) throw bookingError(400, 'invalid_request');

    let id = slugify(name) || 'membre';
    const taken = must(await db.from('staff_members').select('id, position').order('position', { ascending: false })) as { id: string, position: number }[];
    if (taken.some((row) => row.id === id)) id = `${id}-${taken.length + 1}`;

    must(await db.from('staff_members').insert({
        id,
        name,
        role: cleanText(body?.role, 80),
        bookable: false,
        shown_on_team_page: false,
        position: (taken[0]?.position ?? 0) + 1,
    }));
    setResponseStatus(event, 201);
    return { id };
});
