/*
 * GET /api/admin/appointments — liste des réservations (maquette Admin-reservations).
 * ?tab=upcoming|pending|completed|cancelled &period=week|month|all &staff= &service= &q= &page=
 */
import type { ReservationList, ReservationPeriod, ReservationTab } from '#shared/types/admin';

const PAGE_SIZE = 10;
const TABS: ReservationTab[] = ['upcoming', 'pending', 'completed', 'cancelled'];

export default defineEventHandler(async (event): Promise<ReservationList> => {
    const { db } = await requireStaff(event);
    const query = getQuery(event);
    const tab: ReservationTab = TABS.includes(query.tab as ReservationTab) ? query.tab as ReservationTab : 'upcoming';
    const period: ReservationPeriod = query.period === 'month' || query.period === 'all' ? query.period : 'week';
    const staff = typeof query.staff === 'string' && query.staff ? query.staff : null;
    const service = typeof query.service === 'string' && query.service ? query.service : null;
    const search = cleanText(query.q, 80).replace(/[%,()*]/g, ' ').trim();
    const page = Math.max(1, Number(query.page) || 1);
    const now = new Date().toISOString();

    // Période : semaine (lundi → dimanche) ou mois en cours, en heure de Paris
    const today = parisToday();
    let range: { start: string, end: string } | null = null;
    if (period === 'week') range = parisRange(mondayOf(today), 7);
    if (period === 'month') {
        const first = `${today.slice(0, 8)}01`;
        const next = addIsoDays(first, 32).slice(0, 8) + '01';
        range = { start: parisInstant(first, 0).toISOString(), end: parisInstant(next, 0).toISOString() };
    }

    // Recherche : clients (nom, e-mail, téléphone) et prestations correspondants
    let searchFilter: string | null = null;
    if (search) {
        const pattern = `%${search}%`;
        const [customers, services] = await Promise.all([
            db.from('customers').select('id').or(`full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`).limit(200),
            db.from('services').select('id').ilike('name', pattern),
        ]);
        const customerIds = (customers.data ?? []).map((row) => row.id as string);
        const serviceIds = (services.data ?? []).map((row) => row.id as string);
        const parts = [];
        if (customerIds.length) parts.push(`customer_id.in.(${customerIds.join(',')})`);
        if (serviceIds.length) parts.push(`service_id.in.(${serviceIds.join(',')})`);
        if (!parts.length) {
            return { rows: [], total: 0, counts: { upcoming: 0, pending: 0, completed: 0, cancelled: 0 }, page: 1, pageSize: PAGE_SIZE };
        }
        searchFilter = parts.join(',');
    }

    function build(target: ReservationTab, select: string, head = false) {
        let request = db.from('appointments').select(select, { count: 'exact', head });
        if (range) request = request.gte('starts_at', range.start).lt('starts_at', range.end);
        if (staff) request = request.eq('staff_id', staff);
        if (service) request = request.eq('service_id', service);
        if (searchFilter) request = request.or(searchFilter);
        if (target === 'upcoming') request = request.in('status', ['pending', 'confirmed']).gte('starts_at', now);
        if (target === 'pending') request = request.eq('status', 'pending');
        if (target === 'completed') request = request.or(`status.in.(completed,no_show),and(status.eq.confirmed,starts_at.lt.${now})`);
        if (target === 'cancelled') request = request.eq('status', 'cancelled');
        return request;
    }

    const [list, ...counts] = await Promise.all([
        build(tab, ADMIN_APPOINTMENT_FIELDS)
            .order('starts_at', { ascending: tab === 'upcoming' || tab === 'pending' })
            .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
        ...TABS.map((target) => build(target, 'id', true)),
    ]);
    if (list.error) throw dbError(list.error.message);

    return {
        rows: (list.data as unknown as AdminAppointmentRow[]).map(toAdminAppointment),
        total: list.count ?? 0,
        counts: Object.fromEntries(TABS.map((target, index) => [target, counts[index]?.count ?? 0])) as ReservationList['counts'],
        page,
        pageSize: PAGE_SIZE,
    };
});
