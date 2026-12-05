import { pool, withTransaction } from '../db/pool.js';
import { toEventResponse } from '../mappers/event.mapper.js';
import * as eventRepo from '../repositories/event.repository.js';
import * as registrationRepo from '../repositories/registration.repository.js';
import type { AuthUser, EventData } from '../types/index.js';
import { isInPast, localTimeToUtc } from '../utils/dates.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/httpErrors.js';
import type { EventInput } from '../validators/event.validator.js';

function toEventData(input: EventInput): EventData {
  return {
    title: input.title,
    description: input.description,
    startsAt: localTimeToUtc(input.startsLocal, input.timezone),
    timezone: input.timezone,
    venue: input.venue,
    capacity: input.capacity,
    status: input.status,
  };
}

function ensureFutureStart(startsAt: Date) {
  if (isInPast(startsAt)) {
    throw badRequest('Start time must be in the future', { startsLocal: 'Must be in the future' });
  }
}

async function loadEventResponse(eventId: number) {
  const event = await eventRepo.findEventById(pool, eventId);
  if (!event) throw notFound('Event not found');
  return toEventResponse(event);
}

export async function listUpcomingEvents() {
  const events = await eventRepo.findUpcomingPublishedEvents(pool);
  return events.map(toEventResponse);
}

export async function getEventForViewer(eventId: number, viewer?: AuthUser) {
  const event = await eventRepo.findEventById(pool, eventId);
  const isOwner = !!event && viewer?.id === event.organizer_id;

  // Drafts only exist for their organizer. Canceled events stay visible so
  // people following an old link can see what happened.
  if (!event || (event.status === 'draft' && !isOwner)) throw notFound('Event not found');

  let myRegistration = null;
  if (viewer?.role === 'attendee') {
    const reg = await registrationRepo.findActiveRegistration(pool, event.id, viewer.id);
    if (reg) myRegistration = { id: reg.id, registeredAt: reg.created_at.toISOString() };
  }

  return { ...toEventResponse(event), isOwner, myRegistration };
}

export async function createEvent(organizerId: number, input: EventInput) {
  const data = toEventData(input);
  ensureFutureStart(data.startsAt);
  if (data.status === 'canceled') {
    throw badRequest("A new event can't start out canceled", { status: 'Pick draft or published' });
  }

  const eventId = await eventRepo.insertEvent(pool, organizerId, data);
  return loadEventResponse(eventId);
}

export async function updateEvent(organizerId: number, eventId: number, input: EventInput) {
  const data = toEventData(input);

  await withTransaction(async (tx) => {
    // Locking the event means a registration can't sneak in between counting
    // registrations and lowering the capacity.
    const event = await eventRepo.lockEventById(tx, eventId);
    if (!event) throw notFound('Event not found');
    if (event.organizer_id !== organizerId) throw forbidden('You can only edit your own events');
    if (event.status === 'canceled') throw conflict('This event is canceled and can no longer be edited');

    const activeCount = await registrationRepo.countActiveRegistrations(tx, eventId);

    if (data.capacity < activeCount) {
      throw conflict(`Capacity can't be lower than the ${activeCount} people already registered`, {
        capacity: `Must be at least ${activeCount}`,
      });
    }
    if (data.status === 'draft' && event.status !== 'draft' && activeCount > 0) {
      throw conflict("People have already registered, so this event can't go back to draft", {
        status: 'Cancel the event instead',
      });
    }
    // past events can still have their text fixed, as long as the time isn't moved
    if (data.startsAt.getTime() !== event.starts_at.getTime()) {
      ensureFutureStart(data.startsAt);
    }

    await eventRepo.updateEventById(tx, eventId, data);
  });

  return loadEventResponse(eventId);
}

export async function cancelEvent(organizerId: number, eventId: number) {
  const event = await eventRepo.findEventById(pool, eventId);
  if (!event) throw notFound('Event not found');
  if (event.organizer_id !== organizerId) throw forbidden('You can only cancel your own events');

  await eventRepo.setEventStatus(pool, eventId, 'canceled');
  return loadEventResponse(eventId);
}
