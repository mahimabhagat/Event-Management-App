import { DateTime } from 'luxon';
import { badRequest } from './httpErrors.js';

export function localTimeToUtc(local: string, timezone: string): Date {
  const dt = DateTime.fromISO(local, { zone: timezone });
  if (!dt.isValid) {
    throw badRequest('Start date and time is not a valid date', { startsLocal: 'Not a valid date' });
  }
  return dt.toJSDate();
}

export function utcToLocalTime(date: Date, timezone: string): string {
  return DateTime.fromJSDate(date, { zone: timezone }).toFormat("yyyy-LL-dd'T'HH:mm");
}

export const isInPast = (date: Date) => date.getTime() <= Date.now();
