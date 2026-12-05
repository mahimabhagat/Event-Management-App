import type { EventRow } from '../repositories/event.repository.js';
import { isInPast, utcToLocalTime } from '../utils/dates.js';

export function toEventResponse(row: EventRow) {
  return {
    id: row.id,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    title: row.title,
    description: row.description,
    startsAt: row.starts_at.toISOString(),
    startsLocal: utcToLocalTime(row.starts_at, row.timezone),
    timezone: row.timezone,
    venue: row.venue,
    capacity: row.capacity,
    status: row.status,
    registeredCount: row.registered_count,
    spotsLeft: Math.max(0, row.capacity - row.registered_count),
    hasStarted: isInPast(row.starts_at),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
