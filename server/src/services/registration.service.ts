import { pool, withTransaction } from '../db/pool.js';
import { toMyRegistrationResponse, toRegistrationResponse } from '../mappers/registration.mapper.js';
import * as eventRepo from '../repositories/event.repository.js';
import * as registrationRepo from '../repositories/registration.repository.js';
import { isInPast } from '../utils/dates.js';
import { conflict, forbidden, notFound } from '../utils/httpErrors.js';

export async function registerForEvent(eventId: number, userId: number) {
  const registration = await withTransaction(async (tx) => {
    // The row lock on the event makes registrations for the same event run
    // one at a time: the next request waits here until this one commits, then
    // sees the new count. That's what stops two people getting the last place.
    const event = await eventRepo.lockEventById(tx, eventId);
    if (!event || event.status === 'draft') throw notFound('Event not found');
    if (event.status === 'canceled') throw conflict('This event has been canceled');
    if (isInPast(event.starts_at)) throw conflict('This event has already started, registration is closed');

    const existing = await registrationRepo.findActiveRegistration(tx, eventId, userId);
    if (existing) throw conflict("You're already registered for this event");

    const taken = await registrationRepo.countActiveRegistrations(tx, eventId);
    if (taken >= event.capacity) throw conflict('Sorry, this event is full');

    return registrationRepo.insertRegistration(tx, eventId, userId);
  });

  return toRegistrationResponse(registration);
}

export async function cancelRegistration(registrationId: number, userId: number) {
  const canceled = await withTransaction(async (tx) => {
    const reg = await registrationRepo.lockRegistrationById(tx, registrationId);
    if (!reg) throw notFound('Registration not found');
    if (reg.user_id !== userId) throw forbidden('You can only cancel your own registrations');
    if (reg.status === 'canceled') throw conflict('This registration is already canceled');
    if (isInPast(reg.event_starts_at)) {
      throw conflict("The event has already started, so the registration can't be canceled");
    }

    return registrationRepo.markRegistrationCanceled(tx, registrationId);
  });

  return toRegistrationResponse(canceled);
}

export async function listMyRegistrations(userId: number) {
  const rows = await registrationRepo.findRegistrationsByUser(pool, userId);
  return rows.map(toMyRegistrationResponse);
}
