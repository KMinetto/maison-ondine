/*
 * GET /api/admin/customers/:id — fiche client complète (panneau « ClientRecord »).
 */
import type { AdminCustomer, AdminMessage } from '#shared/types/admin';

export default defineEventHandler(async (event): Promise<AdminCustomer> => {
    const { db } = await requireStaff(event, ['owner']);
    const id = requireUuid(getRouterParam(event, 'id'));

    const customer = must(await db.from('customers').select('*').eq('id', id!).is('deleted_at', null).maybeSingle()) as CustomerRow | null;
    if (!customer) throw bookingError(404, 'not_found');

    const [appointments, cards, messages] = await Promise.all([
        db.from('appointments').select('id, starts_at, status, price, customer_id, service:services(name), staff:staff_members(name)')
            .eq('customer_id', customer.id).order('starts_at', { ascending: false }),
        db.from('gift_cards').select('balance').eq('customer_id', customer.id).gte('expires_on', parisToday()),
        db.from('messages').select('id, created_at, channel, kind, status')
            .eq('customer_id', customer.id).order('created_at', { ascending: false }).limit(6),
    ]);
    type Row = VisitRow & { id: string, service: { name: string } | null, staff: { name: string } | null };
    const rows = must(appointments) as unknown as Row[];
    const stats = statsFor(rows);
    const now = Date.now();

    return {
        id: customer.id,
        firstName: customer.first_name,
        lastName: customer.last_name,
        email: customer.email,
        phone: customer.phone,
        since: customer.created_at,
        visits: stats.visits,
        spent: stats.spent,
        giftCardBalance: (must(cards) as { balance: number }[]).reduce((sum, card) => sum + Number(card.balance), 0),
        colorFormula: customer.color_formula,
        hairType: customer.hair_type,
        privateNote: customer.private_note,
        usualStaffId: customer.usual_staff_id,
        smsReminders: customer.sms_reminders,
        emailFollowups: customer.email_followups,
        newsletter: customer.newsletter,
        hasAccount: Boolean(customer.user_id),
        recent: rows.filter((row) => isVisit(row, now)).slice(0, 3).map((row) => ({
            id: row.id,
            day: toParis(new Date(row.starts_at)).day,
            serviceName: row.service?.name ?? '',
            staffName: row.staff?.name ?? '',
            status: row.status,
        })),
        messages: (must(messages) as { id: string, created_at: string, channel: AdminMessage['channel'], kind: AdminMessage['kind'], status: AdminMessage['status'] }[])
            .map((row) => ({ id: row.id, sentAt: row.created_at, channel: row.channel, kind: row.kind, status: row.status })),
    };
});
