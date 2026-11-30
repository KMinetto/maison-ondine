/*
 * GET /api/availability/first-day?service=…&stylist=…
 * Premier jour avec au moins un créneau libre (jour affiché à l'ouverture de l'étape 2).
 */
export default defineEventHandler(async (event): Promise<{ day: string }> => {
    const { service, stylist } = getQuery(event);
    if (typeof service !== 'string' || typeof stylist !== 'string') throw bookingError(400, 'invalid_request');

    const agenda = await loadAgenda(event, service);
    setHeader(event, 'cache-control', 'no-store');
    return { day: firstFreeDay(agenda, candidatesFor(agenda, stylist)) };
});
