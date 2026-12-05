import type { Queryable } from '../db/pool.js';
import type { EventData, EventStatus } from '../types/index.js';

export interface EventRecord {
  id: number;
  organizer_id: number;
  title: string;
  description: string;
  starts_at: Date;
  timezone: string;
  venue: string;
  capacity: number;
  status: EventStatus;
  created_at: Date;
  updated_at: Date;
}

export interface EventRow extends EventRecord {
  organizer_name: string;
  registered_count: number;
}

const SELECT_EVENT_WITH_COUNTS = `
  select e.*, u.name as organizer_name,
    (select count(*)::int from registrations r
      where r.event_id = e.id and r.status = 'active') as registered_count
  from events e
  join users u on u.id = e.organizer_id`;

export async function findEventById(db: Queryable, id: number): Promise<EventRow | undefined> {
  const { rows } = await db.query<EventRow>(`${SELECT_EVENT_WITH_COUNTS} where e.id = $1`, [id]);
  return rows[0];
}

export async function findUpcomingPublishedEvents(db: Queryable): Promise<EventRow[]> {
  const { rows } = await db.query<EventRow>(
    `${SELECT_EVENT_WITH_COUNTS}
     where e.status = 'published' and e.starts_at > now()
     order by e.starts_at asc`,
  );
  return rows;
}

export async function findEventsByOrganizer(db: Queryable, organizerId: number): Promise<EventRow[]> {
  const { rows } = await db.query<EventRow>(
    `${SELECT_EVENT_WITH_COUNTS} where e.organizer_id = $1 order by e.starts_at desc`,
    [organizerId],
  );
  return rows;
}

// Must be called inside a transaction. Other transactions trying to lock the
// same event wait until this one commits or rolls back.
export async function lockEventById(db: Queryable, id: number): Promise<EventRecord | undefined> {
  const { rows } = await db.query<EventRecord>('select * from events where id = $1 for update', [id]);
  return rows[0];
}

export async function insertEvent(db: Queryable, organizerId: number, data: EventData): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `insert into events (organizer_id, title, description, starts_at, timezone, venue, capacity, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id`,
    [organizerId, data.title, data.description, data.startsAt, data.timezone, data.venue, data.capacity, data.status],
  );
  return rows[0].id;
}

export async function updateEventById(db: Queryable, id: number, data: EventData): Promise<void> {
  await db.query(
    `update events
     set title = $2, description = $3, starts_at = $4, timezone = $5,
         venue = $6, capacity = $7, status = $8, updated_at = now()
     where id = $1`,
    [id, data.title, data.description, data.startsAt, data.timezone, data.venue, data.capacity, data.status],
  );
}

export async function setEventStatus(db: Queryable, id: number, status: EventStatus): Promise<void> {
  await db.query('update events set status = $2, updated_at = now() where id = $1', [id, status]);
}
