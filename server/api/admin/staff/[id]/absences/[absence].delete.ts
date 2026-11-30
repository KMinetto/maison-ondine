/*
 * DELETE /api/admin/staff/:id/absences/:absence
 */
export default defineEventHandler(async (event) => {
    const { db } = await requireStaff(event, ['owner']);
    must(await db.from('staff_absences').delete().eq('id', requireUuid(getRouterParam(event, 'absence'))).eq('staff_id', getRouterParam(event, 'id')!));
    return { ok: true };
});
