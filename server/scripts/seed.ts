import bcrypt from 'bcryptjs';
import { DateTime } from 'luxon';
import { sequelize } from '../src/db/sequelize.js';
import { Event, Registration, User } from '../src/models/index.js';

const PASSWORD = 'password123';

const users = {
  priya: { name: 'Priya Shah', email: 'priya@example.com', role: 'organizer' },
  marcus: { name: 'Marcus Lee', email: 'marcus@example.com', role: 'organizer' },
  arjun: { name: 'Arjun Mehta', email: 'arjun@example.com', role: 'organizer' },
  sam: { name: 'Sam Carter', email: 'sam@example.com', role: 'attendee' },
  ana: { name: 'Ana Gomez', email: 'ana@example.com', role: 'attendee' },
  tom: { name: 'Tom Becker', email: 'tom@example.com', role: 'attendee' },
  hannah: { name: 'Hannah Brooks', email: 'hannah.brooks@example.com', role: 'attendee' },
  ravi: { name: 'Ravi Iyer', email: 'ravi.iyer@example.com', role: 'attendee' },
  chloe: { name: 'Chloe Martin', email: 'chloe.m@example.com', role: 'attendee' },
  daniel: { name: 'Daniel Okoro', email: 'dan.okoro@example.com', role: 'attendee' },
  mei: { name: 'Mei Lin', email: 'meilin@example.com', role: 'attendee' },
  oliver: { name: 'Oliver Grant', email: 'ollie.grant@example.com', role: 'attendee' },
  fatima: { name: 'Fatima Khan', email: 'fatima.khan@example.com', role: 'attendee' },
  lucas: { name: 'Lucas Silva', email: 'lucas.silva@example.com', role: 'attendee' },
  grace: { name: "Grace O'Neill", email: 'grace.oneill@example.com', role: 'attendee' },
  noah: { name: 'Noah Fischer', email: 'noah.f@example.com', role: 'attendee' },
  aisha: { name: 'Aisha Bello', email: 'aisha.bello@example.com', role: 'attendee' },
  kenji: { name: 'Kenji Watanabe', email: 'kenji.w@example.com', role: 'attendee' },
} as const;

type UserKey = keyof typeof users;

function atTime(dt: DateTime, time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return dt.set({ hour, minute, second: 0, millisecond: 0 });
}

// e.g. nextWeekday(6, 2, '09:30', 'Europe/London') = the Saturday after next at 9:30 London time.
// Luxon weekdays: 1 = Monday ... 7 = Sunday
function nextWeekday(weekday: number, weeksLater: number, time: string, zone: string) {
  const today = DateTime.now().setZone(zone);
  const daysUntil = (weekday - today.weekday + 7) % 7 || 7;
  return atTime(today.plus({ days: daysUntil + 7 * weeksLater }), time).toJSDate();
}

function daysFromNow(days: number, time: string, zone: string) {
  return atTime(DateTime.now().setZone(zone).plus({ days }), time).toJSDate();
}

interface SeedEvent {
  organizer: UserKey;
  title: string;
  description: string;
  startsAt: Date;
  timezone: string;
  venue: string;
  capacity: number;
  status: 'draft' | 'published' | 'canceled';
  createdDaysAgo: number;
  attendees: UserKey[];
  canceledBy?: UserKey[];
}

const events: SeedEvent[] = [
  {
    organizer: 'priya',
    title: 'Candlelight Jazz: The Songs of Ella & Louis',
    description: `An evening of classic duets and standards by candlelight - "Dream a Little Dream", "Cheek to Cheek", "They Can't Take That Away from Me" and plenty more.

Performed by the Rosa Hart Quartet with guest vocalist Leon Baptiste.

Doors 7pm, music from 7:30 until about 9:15 with a short interval. The bar will be open throughout. Seating is unreserved, so come early if you want to be near the front.`,
    startsAt: nextWeekday(6, 1, '19:30', 'Europe/London'),
    timezone: 'Europe/London',
    venue: 'The Old Library Hall, 22 Leighton Road, Kentish Town, London NW5',
    capacity: 120,
    status: 'published',
    createdDaysAgo: 28,
    attendees: ['hannah', 'oliver', 'sam', 'grace', 'fatima', 'lucas', 'noah', 'chloe', 'mei', 'tom', 'daniel', 'kenji', 'aisha', 'ravi'],
  },
  {
    organizer: 'priya',
    title: "Beginners' Pottery: Wheel Throwing Taster",
    description: `Never touched a pottery wheel? This is the one for you.

In three hours you'll learn to centre clay, open it up and pull the walls into a small bowl or cup. Our potter Jo will be with you the whole time - it's a small group so everyone gets help.

We'll trim, glaze and fire your two best pieces and they'll be ready to collect about three weeks later.

Wear clothes you don't mind getting muddy. Aprons, tea and biscuits provided.`,
    startsAt: nextWeekday(6, 2, '14:00', 'Europe/London'),
    timezone: 'Europe/London',
    venue: 'Clay Corner Studio, Unit 4, 61 Mare Street, Hackney, London E8',
    capacity: 10,
    status: 'published',
    createdDaysAgo: 30,
    attendees: ['chloe', 'sam', 'ana', 'mei', 'fatima', 'grace', 'aisha', 'hannah'],
  },
  {
    organizer: 'priya',
    title: 'Winter Ceilidh with Live Band',
    description: `Scottish and Irish folk dancing with a live band and a caller who'll walk everyone through each dance - no experience or partner needed.

Still waiting to hear back from the venue, will publish once it's confirmed.`,
    startsAt: nextWeekday(6, 6, '19:00', 'Europe/London'),
    timezone: 'Europe/London',
    venue: 'TBC - north London',
    capacity: 150,
    status: 'draft',
    createdDaysAgo: 3,
    attendees: [],
  },
  {
    organizer: 'priya',
    title: 'Sourdough Baking Class',
    description: `A relaxed morning learning how to make a proper sourdough loaf from start to finish: feeding a starter, mixing, stretch-and-folds, shaping and scoring.

You'll go home with your own loaf, a jar of starter and a printed recipe. Coffee and fresh pastries while we wait for the dough to prove.`,
    startsAt: daysFromNow(-12, '10:00', 'Europe/London'),
    timezone: 'Europe/London',
    venue: 'Rye & Crumb Bakery, 9 Chatsworth Road, London E5',
    capacity: 12,
    status: 'published',
    createdDaysAgo: 45,
    attendees: ['hannah', 'sam', 'tom', 'lucas', 'noah', 'kenji', 'grace', 'chloe', 'fatima', 'mei', 'ravi'],
  },
  {
    organizer: 'marcus',
    title: 'Friday Night Stand-Up: New Faces',
    description: `Six up-and-coming comedians, ten minutes each, hosted by Dee Alvarez.

Expect some brand new material - that's half the fun. Some of it will be brilliant and some of it will bomb, and you'll be there for both.

Doors 7:30, show 8pm, done by around 9:45. Two-drink minimum at the bar. Strictly 18+, bring ID.`,
    startsAt: nextWeekday(5, 1, '20:00', 'America/New_York'),
    timezone: 'America/New_York',
    venue: 'The Basement at Rosie\'s, 141 Ludlow St, New York, NY 10002',
    capacity: 80,
    status: 'published',
    createdDaysAgo: 20,
    attendees: ['ana', 'tom', 'chloe', 'mei', 'lucas', 'noah', 'grace', 'hannah', 'kenji'],
    canceledBy: ['sam'],
  },
  {
    organizer: 'marcus',
    title: 'Rooftop Wine Tasting: Natural Wines of the Loire',
    description: `Six wines from small family vineyards in the Loire Valley - crisp whites, a sparkling Vouvray and a couple of light reds - chosen and introduced by sommelier Claire Dubois.

Each wine comes with a small bite (cheese, charcuterie and a couple of vegetarian options).

It's a small group on purpose so there's time for questions. If it rains we move downstairs to the bar.`,
    startsAt: nextWeekday(4, 0, '18:30', 'America/New_York'),
    timezone: 'America/New_York',
    venue: 'Hollis Rooftop, 85 Kent Ave, Williamsburg, Brooklyn, NY 11249',
    capacity: 12,
    status: 'published',
    createdDaysAgo: 18,
    attendees: ['ana', 'tom', 'hannah', 'mei', 'oliver', 'aisha', 'daniel', 'lucas', 'chloe', 'grace', 'kenji', 'noah'],
  },
  {
    organizer: 'marcus',
    title: 'Sunset Photo Walk in Central Park',
    description: `UPDATE: Sorry everyone, we've had to cancel this one - the forecast is heavy rain all afternoon. We'll pick a new date soon and let everyone who signed up know first.

Original plan: a slow two-hour walk from Bethesda Terrace to the Bow Bridge and around the lake, catching the golden hour light. Any camera is fine, phones included.`,
    startsAt: nextWeekday(6, 1, '15:30', 'America/New_York'),
    timezone: 'America/New_York',
    venue: 'Meet at Bethesda Fountain, Central Park, New York',
    capacity: 25,
    status: 'canceled',
    createdDaysAgo: 22,
    attendees: ['chloe', 'sam', 'noah', 'ana'],
  },
  {
    organizer: 'arjun',
    title: 'Sunday Morning Yoga in the Park',
    description: `A gentle hour-long hatha flow under the trees, suitable for complete beginners and regulars alike. Led by Kavya Rao.

Bring your own mat and a bottle of water. We finish with a short guided relaxation and there's usually chai from the stall by the gate afterwards.

If it rains we'll post an update here by 6am.`,
    startsAt: nextWeekday(7, 0, '07:00', 'Asia/Kolkata'),
    timezone: 'Asia/Kolkata',
    venue: 'Cubbon Park, near the Bal Bhavan gate, Bengaluru',
    capacity: 40,
    status: 'published',
    createdDaysAgo: 10,
    attendees: ['ravi', 'aisha', 'kenji', 'fatima', 'mei', 'ana', 'daniel', 'noah', 'oliver', 'lucas', 'grace', 'hannah'],
  },
  {
    organizer: 'arjun',
    title: 'Open Mic & Acoustic Night',
    description: `Our monthly open mic is back - singers, poets, guitarists, the odd ukulele. Everyone gets two songs or about eight minutes.

Want to perform? Sign up at the door from 7pm, slots go fast. Just want to listen? Come along, grab a coffee or a craft soda and enjoy the evening.

A house guitar and keyboard are available if you don't want to carry yours.`,
    startsAt: nextWeekday(5, 0, '19:30', 'Asia/Kolkata'),
    timezone: 'Asia/Kolkata',
    venue: 'The Courtyard Cafe, 12th Main Road, Indiranagar, Bengaluru',
    capacity: 60,
    status: 'published',
    createdDaysAgo: 14,
    attendees: ['ravi', 'kenji', 'fatima', 'daniel', 'aisha', 'oliver'],
  },
];

function signupTimes(event: SeedEvent, count: number): Date[] {
  const from = DateTime.now().minus({ days: event.createdDaysAgo - 1 }).toMillis();
  const to = Math.min(Date.now(), event.startsAt.getTime()) - 2 * 3600_000;
  return Array.from({ length: count }, (_, i) => {
    const wobble = ((i * 37) % 10) / 25;
    const fraction = Math.min(0.98, (i + 0.3 + wobble) / count);
    return new Date(from + (to - from) * fraction);
  });
}

// drops and recreates the tables, so every run starts from a clean slate
await sequelize.sync({ force: true });

const hash = await bcrypt.hash(PASSWORD, 10);
const joined = DateTime.now().minus({ days: 60 }).toJSDate();
const userIds = {} as Record<UserKey, number>;
for (const [key, u] of Object.entries(users) as [UserKey, (typeof users)[UserKey]][]) {
  const user = await User.create({ ...u, passwordHash: hash, createdAt: joined });
  userIds[key] = user.id;
}

let registrationCount = 0;
for (const e of events) {
  if (e.attendees.length > e.capacity) throw new Error(`Too many attendees for "${e.title}"`);

  const createdAt = DateTime.now().minus({ days: e.createdDaysAgo }).toJSDate();
  const updatedAt = e.status === 'canceled' ? DateTime.now().minus({ days: 4 }).toJSDate() : createdAt;

  // silent: keep the backdated updatedAt instead of sequelize setting it to now
  const event = await Event.create(
    {
      organizerId: userIds[e.organizer],
      title: e.title,
      description: e.description,
      startsAt: e.startsAt,
      timezone: e.timezone,
      venue: e.venue,
      capacity: e.capacity,
      status: e.status,
      createdAt,
      updatedAt,
    },
    { silent: true },
  );

  const times = signupTimes(e, e.attendees.length);
  await Registration.bulkCreate(
    e.attendees.map((attendee, i) => ({ eventId: event.id, userId: userIds[attendee], createdAt: times[i] })),
  );

  const daysAgo = (days: number) => DateTime.now().minus({ days }).toJSDate();
  await Registration.bulkCreate(
    (e.canceledBy ?? []).map((attendee) => ({
      eventId: event.id,
      userId: userIds[attendee],
      status: 'canceled' as const,
      createdAt: daysAgo(9),
      canceledAt: daysAgo(2),
    })),
  );

  registrationCount += e.attendees.length + (e.canceledBy?.length ?? 0);
}

console.log(
  `seeded ${Object.keys(users).length} users, ${events.length} events and ${registrationCount} registrations` +
    ` (password for everyone: ${PASSWORD})`,
);
await sequelize.close();
