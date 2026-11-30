/*
 * GET /api/availability?service=…&stylist=…&from=AAAA-MM-JJ&count=7[&ignore=jeton]
 * Créneaux des `count` prochains jours travaillés. `ignore` : rendez-vous en cours de déplacement.
 */
import type { DayAvailability } from '#shared/types/booking';

export default defineEventHandler(async (event): Promise<DayAvailability[]> => {
    const query = getQuery(event);
    const { service, stylist, from, ignore } = query;
    const count = Number(query.count ?? 7);

    if (typeof service !== 'string' || typeof stylist !== 'string' || !isIsoDay(from) || !Number.isInteger(count) || count < 1 || count > 14) {
        throw bookingError(400, 'invalid_request');
    }

    const agenda = await loadAgenda(event, service);
    setHeader(event, 'cache-control', 'no-store');
    return availability(agenda, candidatesFor(agenda, stylist), from, count, typeof ignore === 'string' ? ignore : undefined);
});
