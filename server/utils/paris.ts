/*
 * Heure de Paris côté serveur. Vercel tourne en UTC : on ne se fie jamais à l'heure locale
 * de la machine. Jours « AAAA-MM-JJ », minutes depuis minuit, heures affichées « H:MM ».
 */

const pad = (value: number) => String(value).padStart(2, '0');

const parisFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
});

function parisFields(date: Date) {
    const parts = Object.fromEntries(parisFormat.formatToParts(date).map((part) => [part.type, part.value]));
    return {
        year: Number(parts.year),
        month: Number(parts.month),
        day: Number(parts.day),
        hour: Number(parts.hour),
        minute: Number(parts.minute),
        second: Number(parts.second),
    };
}

/** Décalage de Paris par rapport à UTC à cet instant, en millisecondes */
function parisOffset(date: Date) {
    const fields = parisFields(date);
    const asUtc = Date.UTC(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute, fields.second);
    return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Jour et heure de Paris d'un instant */
export function toParis(date: Date) {
    const fields = parisFields(date);
    return {
        day: `${fields.year}-${pad(fields.month)}-${pad(fields.day)}`,
        minutes: fields.hour * 60 + fields.minute,
    };
}

/** Instant correspondant à un jour et une heure de Paris (gère les changements d'heure) */
export function parisInstant(day: string, minutes: number) {
    const [year, month, date] = day.split('-').map(Number);
    const wall = Date.UTC(year!, month! - 1, date!, 0, minutes);
    let instant = wall - parisOffset(new Date(wall));
    const corrected = parisOffset(new Date(instant));
    if (wall - instant !== corrected) instant = wall - corrected;
    return new Date(instant);
}

export const parisToday = () => toParis(new Date()).day;

export function addIsoDays(day: string, count: number) {
    const [year, month, date] = day.split('-').map(Number);
    const next = new Date(Date.UTC(year!, month! - 1, date! + count));
    return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

/** 0 = dimanche … 6 = samedi */
export function isoWeekday(day: string) {
    const [year, month, date] = day.split('-').map(Number);
    return new Date(Date.UTC(year!, month! - 1, date!)).getUTCDay();
}

/** « 09:00:00 » ou « 9:00 » → minutes */
export function clockToMinutes(time: string) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours! * 60 + minutes!;
}

/** minutes → « 9:00 » */
export const minutesToClock = (total: number) => `${Math.floor(total / 60)}:${pad(total % 60)}`;

export const isIsoDay = (value: unknown): value is string =>
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export const isClock = (value: unknown): value is string =>
    typeof value === 'string' && /^([01]?\d|2[0-3]):[0-5]\d$/.test(value);
