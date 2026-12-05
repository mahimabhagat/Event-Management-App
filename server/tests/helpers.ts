import request from 'supertest';
import { DateTime } from 'luxon';
import { expect } from 'vitest';
import { app } from '../src/app.js';

export const api = () => request(app);

export interface TestUser {
  id: number;
  token: string;
  auth: { Authorization: string };
}

let counter = 0;

export async function createUser(role: 'organizer' | 'attendee'): Promise<TestUser> {
  const n = ++counter;
  const res = await api()
    .post('/api/auth/signup')
    .send({ name: `${role} ${n}`, email: `${role}${n}@test.dev`, password: 'password123', role });
  expect(res.status).toBe(201);
  return { id: res.body.user.id, token: res.body.token, auth: { Authorization: `Bearer ${res.body.token}` } };
}

export function inDays(days: number) {
  return DateTime.utc().plus({ days }).toFormat("yyyy-LL-dd'T'HH:mm");
}

export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Test meetup',
    description: 'Something to test against',
    startsLocal: inDays(7),
    timezone: 'UTC',
    venue: 'Room 101',
    capacity: 10,
    status: 'published',
    ...overrides,
  };
}

export async function createEvent(organizer: TestUser, overrides: Record<string, unknown> = {}) {
  const res = await api().post('/api/events').set(organizer.auth).send(eventPayload(overrides));
  expect(res.status).toBe(201);
  return res.body as { id: number; capacity: number; spotsLeft: number; status: string };
}

export function register(attendee: TestUser, eventId: number) {
  return api().post(`/api/events/${eventId}/registrations`).set(attendee.auth);
}
