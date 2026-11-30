/*
 * GET /api/admin/customers — liste des clients (maquette Admin-clients).
 * ?filter=all|regular|new|lapsed|gift &q= &sort=last|next|name &page= &pageSize=
 */
import type { CustomerList, CustomerTag } from '#shared/types/admin';

const FILTERS = ['all', 'regular', 'new', 'lapsed', 'gift'] as const;
type Filter = typeof FILTERS[number];

export default defineEventHandler(async (event): Promise<CustomerList> => {
    const { db } = await requireStaff(event);
    const query = getQuery(event);
    const filter: Filter = FILTERS.includes(query.filter as Filter) ? query.filter as Filter : 'all';
    const sort = query.sort === 'name' || query.sort === 'next' ? query.sort : 'last';
    const search = cleanText(query.q, 80).toLowerCase();
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(query.pageSize) || 10));
    const today = parisToday();

    const [customers, visits, cards, staff] = await Promise.all([
        fetchAll<{ id: string, full_name: string, email: string, phone: string, created_at: string, usual_staff_id: string | null }>((from, to) =>
            db.from('customers').select('id, full_name, email, phone, created_at, usual_staff_id').is('deleted_at', null).order('created_at').range(from, to)),
        fetchAll<VisitRow>((from, to) => db.from('appointments').select('customer_id, starts_at, status, price').order('starts_at').range(from, to)),
        db.from('gift_cards').select('customer_id, balance').not('customer_id', 'is', null).gte('expires_on', today),
        db.from('staff_members').select('id, color'),
    ]);

    const byCustomer = new Map<string, VisitRow[]>();
    for (const row of visits) byCustomer.set(row.customer_id, [...(byCustomer.get(row.customer_id) ?? []), row]);
    const gifts = new Map<string, number>();
    for (const card of (must(cards) as { customer_id: string, balance: number }[])) gifts.set(card.customer_id, (gifts.get(card.customer_id) ?? 0) + Number(card.balance));
    const colors = new Map((must(staff) as { id: string, color: string }[]).map((row) => [row.id, row.color]));

    const all = customers.map((customer) => {
        const stats = statsFor(byCustomer.get(customer.id) ?? []);
        return {
            id: customer.id,
            name: customer.full_name,
            email: customer.email,
            phone: customer.phone,
            lastVisit: stats.lastVisit,
            nextVisit: stats.nextVisit,
            nextCancelled: stats.nextCancelled,
            rhythmWeeks: stats.rhythmWeeks,
            tags: tagsFor(stats, customer.created_at, gifts.get(customer.id) ?? 0),
            color: avatarColor(customer.usual_staff_id ? colors.get(customer.usual_staff_id) : undefined),
        };
    });

    const digits = search.replace(/\D/g, '');
    const matching = search
        ? all.filter((row) => row.name.toLowerCase().includes(search) || row.email.includes(search)
            || (digits.length >= 3 && row.phone.replace(/\D/g, '').includes(digits)))
        : all;

    const counts = Object.fromEntries(FILTERS.map((key) => [key,
        key === 'all' ? matching.length : matching.filter((row) => row.tags.includes(key as CustomerTag)).length])) as CustomerList['counts'];

    const rows = (filter === 'all' ? matching : matching.filter((row) => row.tags.includes(filter as CustomerTag))).sort((a, b) => {
        if (sort === 'name') return a.name.localeCompare(b.name, 'fr');
        if (sort === 'next') return (a.nextVisit ?? '9999').localeCompare(b.nextVisit ?? '9999');
        return (b.lastVisit ?? '').localeCompare(a.lastVisit ?? '');
    });

    return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, counts, page, pageSize };
});
