export function formatEventTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
    timeZoneName: 'short',
  }).format(new Date(iso));
}

export function formatClock(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
    timeZoneName: 'short',
  }).format(new Date(iso));
}

export function dayAndMonth(iso: string, timeZone: string) {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat('en', { day: 'numeric', timeZone }).format(d),
    month: new Intl.DateTimeFormat('en', { month: 'short', timeZone }).format(d),
  };
}

export function formatTimestamp(iso: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}

export function placesLeft(spotsLeft: number) {
  if (spotsLeft === 0) return 'Sold out';
  return spotsLeft === 1 ? '1 place left' : `${spotsLeft} places left`;
}

export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function allTimeZones(): string[] {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return ['UTC', 'Europe/London', 'America/New_York', 'Asia/Kolkata'];
  }
}
