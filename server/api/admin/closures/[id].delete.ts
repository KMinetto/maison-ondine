/*
 * DELETE /api/admin/closures/:id
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    must(await db.from('closures').delete().eq('id', getRouterParam(event, 'id')!));
    return { ok: true };
});
