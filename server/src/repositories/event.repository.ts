import { literal, Op, type FindAttributeOptions, type IncludeOptions, type Transaction } from 'sequelize';
import { Event, User } from '../models/index.js';
import type { EventData, EventStatus } from '../types/index.js';

export interface EventDetails {
  id: number;
  organizerId: number;
  organizerName: string;
  title: string;
  description: string;
  startsAt: Date;
  timezone: string;
  venue: string;
  capacity: number;
  status: EventStatus;
  registeredCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// `alias` is the name sequelize gives the events table in the query:
// "Event" when querying events directly, "event" when it's included from a registration.
// The count is a subquery so a list of events is still a single query.
export function withOrganizerAndCount(alias = 'Event'): { attributes: FindAttributeOptions; include: IncludeOptions[] } {
  return {
    attributes: {
      include: [
        [
          literal(
            `(select count(*)::int from registrations r where r.event_id = "${alias}"."id" and r.status = 'active')`,
          ),
          'registeredCount',
        ],
      ],
    },
    include: [{ model: User, as: 'organizer', attributes: ['name'] }],
  };
}

export function toEventDetails(event: Event): EventDetails {
  const { registeredCount } = event.get({ plain: true }) as { registeredCount?: number };
  return {
    id: event.id,
    organizerId: event.organizerId,
    organizerName: event.organizer!.name,
    title: event.title,
    description: event.description,
    startsAt: event.startsAt,
    timezone: event.timezone,
    venue: event.venue,
    capacity: event.capacity,
    status: event.status,
    registeredCount: Number(registeredCount ?? 0),
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export async function findEventById(id: number): Promise<EventDetails | undefined> {
  const event = await Event.findByPk(id, withOrganizerAndCount());
  return event ? toEventDetails(event) : undefined;
}

export async function findUpcomingPublishedEvents(): Promise<EventDetails[]> {
  const events = await Event.findAll({
    ...withOrganizerAndCount(),
    where: { status: 'published', startsAt: { [Op.gt]: new Date() } },
    order: [['startsAt', 'ASC']],
  });
  return events.map(toEventDetails);
}

export async function findEventsByOrganizer(organizerId: number): Promise<EventDetails[]> {
  const events = await Event.findAll({
    ...withOrganizerAndCount(),
    where: { organizerId },
    order: [['startsAt', 'DESC']],
  });
  return events.map(toEventDetails);
}

// SELECT ... FOR UPDATE. Must be called inside a transaction: other transactions
// trying to lock the same event wait until this one commits or rolls back.
export function lockEventById(id: number, transaction: Transaction) {
  return Event.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
}

export async function insertEvent(organizerId: number, data: EventData): Promise<number> {
  const event = await Event.create({ ...data, organizerId });
  return event.id;
}

export async function updateEventById(id: number, data: EventData, transaction?: Transaction) {
  await Event.update(data, { where: { id }, transaction });
}

export async function setEventStatus(id: number, status: EventStatus) {
  await Event.update({ status }, { where: { id } });
}
