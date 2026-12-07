import { sequelize } from '../db/sequelize.js';
import { toMyRegistrationResponse, toRegistrationResponse } from '../mappers/registration.mapper.js';
import * as eventRepo from '../repositories/event.repository.js';
import * as registrationRepo from '../repositories/registration.repository.js';
import { isInPast } from '../utils/dates.js';
import { conflict, forbidden, notFound } from '../utils/httpErrors.js';

export async function registerForEvent(eventId: number, userId: number) {
  const registration = await sequelize.transaction(async (tx) => {
    // The row lock on the event makes registrations for the same event run
    // one at a time: the next request waits here until this one commits, then
    // sees the new count. That's what stops two people getting the last place.
    const event = await eventRepo.lockEventById(eventId, tx);
    if (!event || event.status === 'draft') throw notFound('Event not found');
    if (event.status === 'canceled') throw conflict('This event has been canceled');
    if (isInPast(event.startsAt)) throw conflict('This event has already started, registration is closed');

    const existing = await registrationRepo.findActiveRegistration(eventId, userId, tx);
    if (existing) throw conflict("You're already registered for this event");

    const taken = await registrationRepo.countActiveRegistrations(eventId, tx);
    if (taken >= event.capacity) throw conflict('Sorry, this event is full');

    return registrationRepo.insertRegistration(eventId, userId, tx);
  });

  return toRegistrationResponse(registration);
}

export async function cancelRegistration(registrationId: number, userId: number) {
  const canceled = await sequelize.transaction(async (tx) => {
    const reg = await registrationRepo.lockRegistrationById(registrationId, tx);
    if (!reg) throw notFound('Registration not found');
    if (reg.userId !== userId) throw forbidden('You can only cancel your own registrations');
    if (reg.status === 'canceled') throw conflict('This registration is already canceled');
    if (isInPast(reg.event!.startsAt)) {
      throw conflict("The event has already started, so the registration can't be canceled");
    }

    return registrationRepo.markRegistrationCanceled(reg, tx);
  });

  return toRegistrationResponse(canceled);
}

export async function listMyRegistrations(userId: number) {
  const registrations = await registrationRepo.findRegistrationsByUser(userId);
  return registrations.map(toMyRegistrationResponse);
}
