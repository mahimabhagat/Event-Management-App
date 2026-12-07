import type { EventDetails } from '../repositories/event.repository.js';
import { isInPast, utcToLocalTime } from '../utils/dates.js';

export function toEventResponse(event: EventDetails) {
  return {
    id: event.id,
    organizerId: event.organizerId,
    organizerName: event.organizerName,
    title: event.title,
    description: event.description,
    startsAt: event.startsAt.toISOString(),
    startsLocal: utcToLocalTime(event.startsAt, event.timezone),
    timezone: event.timezone,
    venue: event.venue,
    capacity: event.capacity,
    status: event.status,
    registeredCount: event.registeredCount,
    spotsLeft: Math.max(0, event.capacity - event.registeredCount),
    hasStarted: isInPast(event.startsAt),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}
