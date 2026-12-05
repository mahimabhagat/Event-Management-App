import { describe, expect, it } from 'vitest';
import { pool } from '../src/db/pool.js';
import { api, createEvent, createUser, register } from './helpers.js';

async function activeCount(eventId: number) {
  const { rows } = await pool.query(
    `select count(*)::int as n from registrations where event_id = $1 and status = 'active'`,
    [eventId],
  );
  return rows[0].n as number;
}

describe('registering for an event', () => {
  it('registers an attendee and reduces the places left', async () => {
    const organizer = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(organizer, { capacity: 5 });

    const res = await register(attendee, event.id);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('active');

    const detail = await api().get(`/api/events/${event.id}`).set(attendee.auth);
    expect(detail.body.spotsLeft).toBe(4);
    expect(detail.body.myRegistration.id).toBe(res.body.id);
  });

  it('rejects a second registration by the same attendee', async () => {
    const organizer = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(organizer);

    expect((await register(attendee, event.id)).status).toBe(201);
    const second = await register(attendee, event.id);

    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/already registered/i);
    expect(await activeCount(event.id)).toBe(1);
  });

  it('lets an attendee register again after canceling', async () => {
    const organizer = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(organizer);

    const first = await register(attendee, event.id);
    const cancel = await api().post(`/api/registrations/${first.body.id}/cancel`).set(attendee.auth);
    expect(cancel.status).toBe(200);

    const again = await register(attendee, event.id);
    expect(again.status).toBe(201);
    expect(await activeCount(event.id)).toBe(1);
  });

  it('rejects registration when the event is full, and frees the place on cancel', async () => {
    const organizer = await createUser('organizer');
    const [a, b, c] = await Promise.all([createUser('attendee'), createUser('attendee'), createUser('attendee')]);
    const event = await createEvent(organizer, { capacity: 2 });

    const regA = await register(a, event.id);
    expect(regA.status).toBe(201);
    expect((await register(b, event.id)).status).toBe(201);

    const full = await register(c, event.id);
    expect(full.status).toBe(409);
    expect(full.body.error).toMatch(/full/i);

    await api().post(`/api/registrations/${regA.body.id}/cancel`).set(a.auth).expect(200);
    expect((await register(c, event.id)).status).toBe(201);
    expect(await activeCount(event.id)).toBe(2);
  });

  it('rejects registration for canceled, draft and already-started events', async () => {
    const organizer = await createUser('organizer');
    const attendee = await createUser('attendee');

    const canceled = await createEvent(organizer);
    await api().post(`/api/events/${canceled.id}/cancel`).set(organizer.auth).expect(200);
    const res1 = await register(attendee, canceled.id);
    expect(res1.status).toBe(409);
    expect(res1.body.error).toMatch(/canceled/i);

    const draft = await createEvent(organizer, { status: 'draft' });
    expect((await register(attendee, draft.id)).status).toBe(404);

    // The API won't let you create an event in the past, so move it back directly.
    const started = await createEvent(organizer);
    await pool.query(`update events set starts_at = now() - interval '1 hour' where id = $1`, [started.id]);
    const res3 = await register(attendee, started.id);
    expect(res3.status).toBe(409);
    expect(res3.body.error).toMatch(/started/i);
  });

  it('only allows attendees to register', async () => {
    const organizer = await createUser('organizer');
    const event = await createEvent(organizer);

    expect((await api().post(`/api/events/${event.id}/registrations`)).status).toBe(401);
    expect((await register(organizer, event.id)).status).toBe(403);
  });

  it("doesn't let an attendee cancel someone else's registration", async () => {
    const organizer = await createUser('organizer');
    const owner = await createUser('attendee');
    const other = await createUser('attendee');
    const event = await createEvent(organizer);

    const reg = await register(owner, event.id);
    const res = await api().post(`/api/registrations/${reg.body.id}/cancel`).set(other.auth);

    expect(res.status).toBe(403);
    expect(await activeCount(event.id)).toBe(1);
  });
});

describe('concurrent registrations', () => {
  it('never goes over capacity when many people go for the last places at once', async () => {
    const organizer = await createUser('organizer');
    const event = await createEvent(organizer, { capacity: 3 });
    const attendees = await Promise.all(Array.from({ length: 15 }, () => createUser('attendee')));

    const results = await Promise.all(attendees.map((a) => register(a, event.id)));
    const statuses = results.map((r) => r.status);

    expect(statuses.filter((s) => s === 201)).toHaveLength(3);
    expect(statuses.filter((s) => s === 409)).toHaveLength(12);
    expect(await activeCount(event.id)).toBe(3);
  });

  it('only creates one registration when the same attendee double-submits', async () => {
    const organizer = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(organizer, { capacity: 10 });

    const results = await Promise.all(Array.from({ length: 8 }, () => register(attendee, event.id)));

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await activeCount(event.id)).toBe(1);
  });
});

describe('attendee dashboard', () => {
  it('lists only my own registrations, including canceled ones marked as such', async () => {
    const organizer = await createUser('organizer');
    const me = await createUser('attendee');
    const someoneElse = await createUser('attendee');
    const e1 = await createEvent(organizer, { title: 'One' });
    const e2 = await createEvent(organizer, { title: 'Two' });

    await register(me, e1.id);
    const r2 = await register(me, e2.id);
    await register(someoneElse, e1.id);
    await api().post(`/api/registrations/${r2.body.id}/cancel`).set(me.auth).expect(200);

    const res = await api().get('/api/me/registrations').set(me.auth);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    const byTitle = Object.fromEntries(res.body.map((r: any) => [r.event.title, r.status]));
    expect(byTitle).toEqual({ One: 'active', Two: 'canceled' });
  });
});
