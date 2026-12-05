import type { AttendeeRow, MyRegistrationRow, RegistrationRow } from '../repositories/registration.repository.js';
import { toEventResponse } from './event.mapper.js';

export function toRegistrationResponse(row: RegistrationRow) {
  return {
    id: row.id,
    eventId: row.event_id,
    status: row.status,
    registeredAt: row.created_at.toISOString(),
    canceledAt: row.canceled_at ? row.canceled_at.toISOString() : null,
  };
}

export function toMyRegistrationResponse(row: MyRegistrationRow) {
  return {
    id: row.registration_id,
    status: row.registration_status,
    registeredAt: row.registered_at.toISOString(),
    canceledAt: row.canceled_at ? row.canceled_at.toISOString() : null,
    event: toEventResponse(row),
  };
}

export function toAttendeeResponse(row: AttendeeRow) {
  return {
    registrationId: row.id,
    name: row.name,
    email: row.email,
    registeredAt: row.created_at.toISOString(),
  };
}
