import { pool } from '../db/pool.js';
import { toEventResponse } from '../mappers/event.mapper.js';
import { toAttendeeResponse } from '../mappers/registration.mapper.js';
import * as eventRepo from '../repositories/event.repository.js';
import * as registrationRepo from '../repositories/registration.repository.js';
import { forbidden, notFound } from '../utils/httpErrors.js';

export async function listOrganizerEvents(organizerId: number) {
  const events = await eventRepo.findEventsByOrganizer(pool, organizerId);
  return events.map(toEventResponse);
}

export async function getAttendeeList(organizerId: number, eventId: number) {
  const event = await eventRepo.findEventById(pool, eventId);
  if (!event) throw notFound('Event not found');
  if (event.organizer_id !== organizerId) {
    throw forbidden('You can only see attendees for your own events');
  }

  const attendees = await registrationRepo.findActiveAttendees(pool, eventId);
  return {
    event: toEventResponse(event),
    attendees: attendees.map(toAttendeeResponse),
  };
}
