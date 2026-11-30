/*
 * GET /api/account — tout l'espace client en une requête : coordonnées, fiche, préférences,
 * rendez-vous à venir, historique, carte cadeau, suggestion de retouche.
 */
import type { Account, AccountAppointment } from '#shared/types/account';
import type { BookingStatus } from '#shared/types/booking';

interface Row {
    token: string
    starts_at: string
    ends_at: string
    status: BookingStatus
    price: number | null
    price_from: boolean
    service_id: string
    staff_id: string
    service: { name: string, bookable_online: boolean, archived: boolean } | null
    staff: { name: string } | null
}

export default defineEventHandler(async (event): Promise<Account> => {
    const { user, customer, db } = await requireCustomer(event);
    const today = parisToday();

    const [appointments, settings, giftCards, staffAccount, usualStylist] = await Promise.all([
        db.from('appointments')
            .select('token, starts_at, ends_at, status, price, price_from, service_id, staff_id, service:services(name, bookable_online, archived), staff:staff_members(name)')
            .eq('customer_id', customer.id)
            .order('starts_at', { ascending: false }),
        db.from('settings').select('free_cancellation_hours').single(),
        db.from('gift_cards').select('balance').eq('customer_id', customer.id).gte('expires_on', today),
        db.from('staff_accounts').select('role').eq('user_id', user.sub).maybeSingle(),
        customer.usual_staff_id
            ? db.from('staff_members').select('name').eq('id', customer.usual_staff_id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
    ]);

    const failure = appointments.error ?? settings.error ?? giftCards.error ?? staffAccount.error;
    if (failure) throw dbError(failure.message);

    const freeHours = settings.data!.free_cancellation_hours as number;
    const now = Date.now();

    const toAppointment = (row: Row): AccountAppointment => {
        const { day, minutes } = toParis(new Date(row.starts_at));
        const active = isActive(row.status);
        return {
            token: row.token,
            day,
            time: minutesToClock(minutes),
            startsAt: row.starts_at,
            serviceId: row.service_id,
            serviceName: row.service?.name ?? '',
            duration: Math.round((Date.parse(row.ends_at) - Date.parse(row.starts_at)) / 60_000),
            stylistId: row.staff_id,
            stylistName: row.staff?.name ?? '',
            price: row.price === null ? null : Number(row.price),
            priceFrom: row.price_from,
            status: row.status,
            canChange: active && isWithinFreePeriod(row.starts_at, freeHours),
        };
    };

    const rows = (appointments.data ?? []) as unknown as Row[];
    const upcoming = rows
        .filter((row) => isActive(row.status) && Date.parse(row.starts_at) > now)
        .reverse()
        .map(toAppointment);
    // Visites honorées : terminées, ou confirmées et passées (le salon ne les clôt qu'au lot 5b)
    const visits = rows.filter((row) => row.status === 'completed' || (row.status === 'confirmed' && Date.parse(row.starts_at) <= now));
    const history = visits.map(toAppointment);

    // Rythme habituel : écart moyen entre deux visites
    let averageWeeks: number | null = null;
    if (visits.length >= 2) {
        const first = Date.parse(visits.at(-1)!.starts_at);
        const last = Date.parse(visits[0]!.starts_at);
        averageWeeks = Math.max(1, Math.round((last - first) / (visits.length - 1) / (7 * 86_400_000)));
    }
    const lastVisit = history[0]?.day ?? null;

    let touchUp: Account['touchUp'] = null;
    const latest = visits[0];
    if (!upcoming.length && averageWeeks && latest?.service?.bookable_online && !latest.service.archived) {
        touchUp = {
            serviceId: latest.service_id,
            serviceName: latest.service.name,
            stylistId: latest.staff_id,
            day: addIsoDays(lastVisit!, averageWeeks * 7),
        };
    }

    return {
        firstName: customer.first_name,
        lastName: customer.last_name,
        email: customer.email,
        phone: customer.phone,
        updatedAt: customer.updated_at,
        customerSince: customer.created_at,
        hair: {
            usualStylist: (usualStylist.data as { name: string } | null)?.name ?? null,
            colorFormula: customer.color_formula,
            hairType: customer.hair_type,
            averageWeeks,
            lastVisit,
        },
        preferences: {
            emailConfirmations: customer.email_confirmations,
            smsReminders: customer.sms_reminders,
            emailFollowups: customer.email_followups,
            newsletter: customer.newsletter,
            preferredStylistId: customer.preferred_staff_id,
        },
        giftCardBalance: (giftCards.data ?? []).reduce((sum, card) => sum + Number(card.balance), 0),
        upcoming,
        history,
        visitCount: visits.length,
        touchUp,
        role: (staffAccount.data?.role as Account['role']) ?? null,
    };
});
