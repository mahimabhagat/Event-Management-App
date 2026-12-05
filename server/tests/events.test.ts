import { describe, expect, it } from 'vitest';
import { api, createEvent, createUser, eventPayload, inDays, register } from './helpers.js';

describe('creating events', () => {
  it('requires an organizer account', async () => {
    const attendee = await createUser('attendee');

    expect((await api().post('/api/events').send(eventPayload())).status).toBe(401);
    expect((await api().post('/api/events').set(attendee.auth).send(eventPayload())).status).toBe(403);
  });

  it('validates required fields and capacity', async () => {
    const organizer = await createUser('organizer');
    const post = (body: object) => api().post('/api/events').set(organizer.auth).send(body);

    const missing = await post({ ...eventPayload(), title: '   ', venue: undefined });
    expect(missing.status).toBe(400);
    expect(missing.body.fields.title).toMatch(/required/i);
    expect(missing.body.fields.venue).toMatch(/required/i);

    expect((await post(eventPayload({ capacity: 0 }))).body.fields.capacity).toBeDefined();
    expect((await post(eventPayload({ capacity: -5 }))).status).toBe(400);
    expect((await post(eventPayload({ capacity: 2.5 }))).status).toBe(400);
    expect((await post(eventPayload({ timezone: 'Mars/Olympus' }))).body.fields.timezone).toBeDefined();
    expect((await post(eventPayload({ startsLocal: inDays(-1) }))).body.fields.startsLocal).toBeDefined();
  });

  it('stores the start time in the event time zone', async () => {
    const organizer = await createUser('organizer');
    const res = await api()
      .post('/api/events')
      .set(organizer.auth)
      .send(eventPayload({ startsLocal: '2099-07-01T18:30', timezone: 'Europe/London' }));

    expect(res.status).toBe(201);
    // London is on BST (UTC+1) in July
    expect(res.body.startsAt).toBe('2099-07-01T17:30:00.000Z');
    expect(res.body.startsLocal).toBe('2099-07-01T18:30');
    expect(res.body.timezone).toBe('Europe/London');
  });
});

describe('editing events', () => {
  it("doesn't let one organizer edit or cancel another organizer's event", async () => {
    const owner = await createUser('organizer');
    const intruder = await createUser('organizer');
    const event = await createEvent(owner, { title: 'Original' });

    const edit = await api().put(`/api/events/${event.id}`).set(intruder.auth).send(eventPayload({ title: 'Hacked' }));
    expect(edit.status).toBe(403);

    const cancel = await api().post(`/api/events/${event.id}/cancel`).set(intruder.auth);
    expect(cancel.status).toBe(403);

    const after = await api().get(`/api/events/${event.id}`);
    expect(after.body.title).toBe('Original');
    expect(after.body.status).toBe('published');
  });

  it('lets the owner edit their event', async () => {
    const owner = await createUser('organizer');
    const event = await createEvent(owner);

    const res = await api()
      .put(`/api/events/${event.id}`)
      .set(owner.auth)
      .send(eventPayload({ title: 'Renamed', capacity: 50 }));

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Renamed');
    expect(res.body.capacity).toBe(50);
  });

  it("won't reduce capacity below the number of active registrations", async () => {
    const owner = await createUser('organizer');
    const event = await createEvent(owner, { capacity: 5 });
    const attendees = await Promise.all([createUser('attendee'), createUser('attendee'), createUser('attendee')]);
    for (const a of attendees) await register(a, event.id);

    const tooLow = await api().put(`/api/events/${event.id}`).set(owner.auth).send(eventPayload({ capacity: 2 }));
    expect(tooLow.status).toBe(409);
    expect(tooLow.body.fields.capacity).toMatch(/at least 3/);

    const exact = await api().put(`/api/events/${event.id}`).set(owner.auth).send(eventPayload({ capacity: 3 }));
    expect(exact.status).toBe(200);
    expect(exact.body.spotsLeft).toBe(0);
  });
});

describe('public listing', () => {
  it('only shows published, upcoming events', async () => {
    const organizer = await createUser('organizer');
    await createEvent(organizer, { title: 'Published' });
    await createEvent(organizer, { title: 'Draft', status: 'draft' });
    const canceled = await createEvent(organizer, { title: 'Canceled' });
    await api().post(`/api/events/${canceled.id}/cancel`).set(organizer.auth).expect(200);

    const res = await api().get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.map((e: any) => e.title)).toEqual(['Published']);
  });

  it('hides drafts from everyone but their organizer', async () => {
    const owner = await createUser('organizer');
    const other = await createUser('organizer');
    const draft = await createEvent(owner, { status: 'draft' });

    expect((await api().get(`/api/events/${draft.id}`)).status).toBe(404);
    expect((await api().get(`/api/events/${draft.id}`).set(other.auth)).status).toBe(404);
    expect((await api().get(`/api/events/${draft.id}`).set(owner.auth)).status).toBe(200);
  });
});

describe('organizer dashboard', () => {
  it('shows the attendee list to the owner only', async () => {
    const owner = await createUser('organizer');
    const otherOrganizer = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(owner);
    await register(attendee, event.id);

    const mine = await api().get(`/api/organizer/events/${event.id}/attendees`).set(owner.auth);
    expect(mine.status).toBe(200);
    expect(mine.body.attendees).toHaveLength(1);
    expect(mine.body.attendees[0]).toMatchObject({ name: expect.any(String), email: expect.stringContaining('@') });
    expect(mine.body.attendees[0].registeredAt).toBeDefined();

    const theirs = await api().get(`/api/organizer/events/${event.id}/attendees`).set(otherOrganizer.auth);
    expect(theirs.status).toBe(403);
    expect(theirs.body.attendees).toBeUndefined();

    const asAttendee = await api().get(`/api/organizer/events/${event.id}/attendees`).set(attendee.auth);
    expect(asAttendee.status).toBe(403);
  });

  it("lists only the organizer's own events with counts", async () => {
    const owner = await createUser('organizer');
    const other = await createUser('organizer');
    const attendee = await createUser('attendee');
    const event = await createEvent(owner, { capacity: 4 });
    await createEvent(other);
    await register(attendee, event.id);

    const res = await api().get('/api/organizer/events').set(owner.auth);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ id: event.id, capacity: 4, registeredCount: 1, spotsLeft: 3 });
  });
});
