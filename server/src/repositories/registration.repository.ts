import type { Queryable } from '../db/pool.js';
import type { RegistrationStatus } from '../types/index.js';
import type { EventRow } from './event.repository.js';

export interface RegistrationRow {
  id: number;
  event_id: number;
  user_id: number;
  status: RegistrationStatus;
  created_at: Date;
  canceled_at: Date | null;
}

export interface MyRegistrationRow extends EventRow {
  registration_id: number;
  registration_status: RegistrationStatus;
  registered_at: Date;
  canceled_at: Date | null;
}

export interface AttendeeRow {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

export async function countActiveRegistrations(db: Queryable, eventId: number): Promise<number> {
  const { rows } = await db.query<{ count: number }>(
    `select count(*)::int as count from registrations where event_id = $1 and status = 'active'`,
    [eventId],
  );
  return rows[0].count;
}

export async function findActiveRegistration(
  db: Queryable,
  eventId: number,
  userId: number,
): Promise<RegistrationRow | undefined> {
  const { rows } = await db.query<RegistrationRow>(
    `select * from registrations where event_id = $1 and user_id = $2 and status = 'active'`,
    [eventId, userId],
  );
  return rows[0];
}

export async function insertRegistration(db: Queryable, eventId: number, userId: number): Promise<RegistrationRow> {
  const { rows } = await db.query<RegistrationRow>(
    'insert into registrations (event_id, user_id) values ($1, $2) returning *',
    [eventId, userId],
  );
  return rows[0];
}

export async function lockRegistrationById(
  db: Queryable,
  id: number,
): Promise<(RegistrationRow & { event_starts_at: Date }) | undefined> {
  const { rows } = await db.query(
    `select r.*, e.starts_at as event_starts_at
     from registrations r
     join events e on e.id = r.event_id
     where r.id = $1
     for update of r`,
    [id],
  );
  return rows[0];
}

export async function markRegistrationCanceled(db: Queryable, id: number): Promise<RegistrationRow> {
  const { rows } = await db.query<RegistrationRow>(
    `update registrations set status = 'canceled', canceled_at = now()
     where id = $1
     returning *`,
    [id],
  );
  return rows[0];
}

export async function findRegistrationsByUser(db: Queryable, userId: number): Promise<MyRegistrationRow[]> {
  const { rows } = await db.query<MyRegistrationRow>(
    `select r.id as registration_id, r.status as registration_status,
            r.created_at as registered_at, r.canceled_at,
            e.*, u.name as organizer_name,
            (select count(*)::int from registrations r2
              where r2.event_id = e.id and r2.status = 'active') as registered_count
     from registrations r
     join events e on e.id = r.event_id
     join users u on u.id = e.organizer_id
     where r.user_id = $1
     order by e.starts_at asc, r.created_at desc`,
    [userId],
  );
  return rows;
}

export async function findActiveAttendees(db: Queryable, eventId: number): Promise<AttendeeRow[]> {
  const { rows } = await db.query<AttendeeRow>(
    `select r.id, u.name, u.email, r.created_at
     from registrations r
     join users u on u.id = r.user_id
     where r.event_id = $1 and r.status = 'active'
     order by r.created_at asc`,
    [eventId],
  );
  return rows;
}
