import type { UbaDirectoryEvent } from '../data/eventsCatalog';

function toIcsTimestamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/**
 * Downloads a valid RFC 5545 .ics calendar file for an event with confirmed ISO dates.
 * Returns false if confirmed dates are not yet supplied (never fabricates dates).
 */
export function downloadEventIcs(event: UbaDirectoryEvent): boolean {
  if (!event.startDateIso || !event.endDateIso) return false;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Unnat Bharat Abhiyan RIT//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.slug}@uba-rit`,
    `DTSTAMP:${toIcsTimestamp(new Date().toISOString())}`,
    `DTSTART:${toIcsTimestamp(event.startDateIso)}`,
    `DTEND:${toIcsTimestamp(event.endDateIso)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.shortDescription)}`,
    `LOCATION:${escapeIcsText(event.venueLabel)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.slug}.ics`;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}
