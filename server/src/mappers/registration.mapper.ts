import type { Registration } from '../models/index.js';
import type { Attendee, MyRegistration } from '../repositories/registration.repository.js';
import { toEventResponse } from './event.mapper.js';

export function toRegistrationResponse(registration: Registration) {
  return {
    id: registration.id,
    eventId: registration.eventId,
    status: registration.status,
    registeredAt: registration.createdAt.toISOString(),
    canceledAt: registration.canceledAt ? registration.canceledAt.toISOString() : null,
  };
}

export function toMyRegistrationResponse(registration: MyRegistration) {
  return {
    id: registration.id,
    status: registration.status,
    registeredAt: registration.registeredAt.toISOString(),
    canceledAt: registration.canceledAt ? registration.canceledAt.toISOString() : null,
    event: toEventResponse(registration.event),
  };
}

export function toAttendeeResponse(attendee: Attendee) {
  return {
    registrationId: attendee.registrationId,
    name: attendee.name,
    email: attendee.email,
    registeredAt: attendee.registeredAt.toISOString(),
  };
}
