/*
 * Fichier .ics (iCalendar) d'un rendez-vous, généré dans le navigateur.
 */
interface CalendarEvent {
    uid: string
    title: string
    description: string
    location: string
    start: Date
    end: Date
}

const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escape = (text: string) => text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (char) => `\\${char}`);

export function buildIcs(event: CalendarEvent) {
    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Maison Ondine//Reservation//FR',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${event.uid}@maison-ondine.fr`,
        `DTSTAMP:${stamp(new Date())}`,
        `DTSTART:${stamp(event.start)}`,
        `DTEND:${stamp(event.end)}`,
        `SUMMARY:${escape(event.title)}`,
        `DESCRIPTION:${escape(event.description)}`,
        `LOCATION:${escape(event.location)}`,
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n');
}

export function downloadIcs(event: CalendarEvent, filename = 'maison-ondine-rendez-vous.ics') {
    const blob = new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
