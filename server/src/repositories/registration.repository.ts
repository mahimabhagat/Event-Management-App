import type { Transaction } from 'sequelize';
import { Event, Registration, User } from '../models/index.js';
import type { RegistrationStatus } from '../types/index.js';
import { toEventDetails, withOrganizerAndCount, type EventDetails } from './event.repository.js';

export interface MyRegistration {
  id: number;
  status: RegistrationStatus;
  registeredAt: Date;
  canceledAt: Date | null;
  event: EventDetails;
}

export interface Attendee {
  registrationId: number;
  name: string;
  email: string;
  registeredAt: Date;
}

export function countActiveRegistrations(eventId: number, transaction?: Transaction) {
  return Registration.count({ where: { eventId, status: 'active' }, transaction });
}

export function findActiveRegistration(eventId: number, userId: number, transaction?: Transaction) {
  return Registration.findOne({ where: { eventId, userId, status: 'active' }, transaction });
}

export function insertRegistration(eventId: number, userId: number, transaction: Transaction) {
  return Registration.create({ eventId, userId }, { transaction });
}

// Locks only the registration row, not the event it's joined to.
export function lockRegistrationById(id: number, transaction: Transaction) {
  return Registration.findByPk(id, {
    include: [{ model: Event, as: 'event', attributes: ['id', 'startsAt'], required: true }],
    lock: { level: transaction.LOCK.UPDATE, of: Registration },
    transaction,
  });
}

export function markRegistrationCanceled(registration: Registration, transaction: Transaction) {
  return registration.update({ status: 'canceled', canceledAt: new Date() }, { transaction });
}

export async function findRegistrationsByUser(userId: number): Promise<MyRegistration[]> {
  const registrations = await Registration.findAll({
    where: { userId },
    include: [{ model: Event, as: 'event', required: true, ...withOrganizerAndCount('event') }],
    order: [
      [{ model: Event, as: 'event' }, 'startsAt', 'ASC'],
      ['createdAt', 'DESC'],
    ],
  });

  return registrations.map((r) => ({
    id: r.id,
    status: r.status,
    registeredAt: r.createdAt,
    canceledAt: r.canceledAt,
    event: toEventDetails(r.event!),
  }));
}

export async function findActiveAttendees(eventId: number): Promise<Attendee[]> {
  const registrations = await Registration.findAll({
    where: { eventId, status: 'active' },
    include: [{ model: User, as: 'user', attributes: ['name', 'email'], required: true }],
    order: [['createdAt', 'ASC']],
  });

  return registrations.map((r) => ({
    registrationId: r.id,
    name: r.user!.name,
    email: r.user!.email,
    registeredAt: r.createdAt,
  }));
}
