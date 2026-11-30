/*
 * Dates du tunnel : jours au format ISO « AAAA-MM-JJ » et heures « HH:MM », en heure locale.
 * Libellés français identiques aux maquettes (« Mer. 9 sept », « Mercredi 9 septembre 2026 »).
 */

const pad = (value: number) => String(value).padStart(2, '0');

export function toIsoDay(date: Date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromIsoDay(day: string) {
    const [year, month, date] = day.split('-').map(Number);
    return new Date(year!, month! - 1, date!);
}

export function addDays(day: string, count: number) {
    const date = fromIsoDay(day);
    date.setDate(date.getDate() + count);
    return toIsoDay(date);
}

export function toMinutes(time: string) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours! * 60 + minutes!;
}

export function fromMinutes(total: number) {
    return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

/** Date locale à partir d'un jour et d'une heure */
export function atTime(day: string, time: string) {
    const date = fromIsoDay(day);
    const minutes = toMinutes(time);
    date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    return date;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', options);

/** « Mar » */
export const weekdayShort = (day: string) => capitalize(fmt({ weekday: 'short' }).format(fromIsoDay(day)).replace('.', ''));

/** « mercredi » */
export const weekdayLong = (day: string) => fmt({ weekday: 'long' }).format(fromIsoDay(day));

/** « 9 » */
export const dayNumber = (day: string) => String(fromIsoDay(day).getDate());

/** « Mer. 9 sept » */
export function dayLabel(day: string) {
    const date = fromIsoDay(day);
    const weekday = capitalize(fmt({ weekday: 'short' }).format(date));
    const month = fmt({ month: 'short' }).format(date).replace('.', '');
    return `${weekday.endsWith('.') ? weekday : `${weekday}.`} ${date.getDate()} ${month}`;
}

/** « Mercredi 9 septembre 2026 » */
export const dayLong = (day: string) => capitalize(fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(fromIsoDay(day)));

/** « mercredi 9 septembre » */
export const dayMedium = (day: string) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(fromIsoDay(day));

/** « 2 juillet 2026 » */
export const dateLong = (day: string) => fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(fromIsoDay(day));

/** « 2 juil. 2026 » */
export const dateShort = (day: string) => fmt({ day: 'numeric', month: 'short', year: 'numeric' }).format(fromIsoDay(day));

/** « 21 octobre » */
export const dateDayMonth = (day: string) => fmt({ day: 'numeric', month: 'long' }).format(fromIsoDay(day));

/** « Sept. », « Juil. », « Mai » */
export function monthShort(day: string) {
    const month = fmt({ month: 'short' }).format(fromIsoDay(day));
    return capitalize(month);
}

/** « Septembre 2026 » */
export const monthLabel = (day: string) => capitalize(fmt({ month: 'long', year: 'numeric' }).format(fromIsoDay(day)));

/** « dans 5 jours », « demain », « aujourd'hui » */
export function relativeDays(day: string, from = new Date()) {
    const diff = Math.round((fromIsoDay(day).getTime() - fromIsoDay(toIsoDay(from)).getTime()) / 86_400_000);
    if (diff <= 0) return "aujourd'hui";
    if (diff === 1) return 'demain';
    return `dans ${diff} jours`;
}
