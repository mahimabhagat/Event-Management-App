# Turnout

My take on the event management task. Organizers can create and manage events, attendees can find them and register.

Stack: React + Vite + Redux Toolkit for the frontend, Express 5 for the API, Postgres with Sequelize as the ORM. Everything is in TypeScript.

Demo video: https://drive.google.com/file/d/1zu_bp82NyOtgWFCYHW6e7mnF1YI5C2f_/view?usp=sharing

## Getting it running

You'll need Node 22+ and a local Postgres. I used Node 24 and Postgres 17.

Backend first:

```
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `server/.env` and fill in your Postgres username/password in both `DATABASE_URL` and `TEST_DATABASE_URL`, and put any random string in `JWT_SECRET`:

| Variable | What it's for |
| --- | --- |
| `PORT` | port for the API, defaults to 4000 |
| `DATABASE_URL` | the main database, e.g. `postgres://postgres:yourpassword@localhost:5432/eventhub` |
| `TEST_DATABASE_URL` | a separate database for the tests. It gets wiped on every test run, so don't point it at real data |
| `JWT_SECRET` | used to sign login tokens. Any long random string works locally |

The real `.env` is gitignored, only `.env.example` with placeholder values is in the repo. The frontend doesn't need any env variables.

Then:

```
npm run db:setup
npm run dev
```

`db:setup` creates the two databases (`eventhub` and `eventhub_test`) if they're missing, creates the tables from the Sequelize models (`sequelize.sync()`) and fills in some sample data. The API runs on http://localhost:4000. If you want fresh sample data later, just run `npm run db:seed` again (it drops and recreates the tables first).

Then the frontend, in a second terminal:

```
cd client
npm install
npm run dev
```

Go to http://localhost:5173. The Vite dev server proxies `/api` to the backend so there's nothing else to configure.

### Accounts to try

All of them use the password `password123`. The login page has links that fill in a few of them for you.

- `priya@example.com` - organizer in London. Has a jazz night, a pottery class that's nearly full, a draft, and a baking class that already happened.
- `marcus@example.com` - organizer in New York. Comedy night, a sold-out wine tasting, and a photo walk he canceled because of rain.
- `arjun@example.com` - organizer in Bengaluru. Park yoga and an open mic.
- `sam@example.com` - attendee. Probably the best one to look at the "My tickets" page with, since Sam has upcoming, past and canceled stuff.
- `ana@example.com`, `tom@example.com` - more attendees. There are a dozen others too, mainly so the attendee lists have people in them.

The seed dates are relative to the day you run it, so the events won't go stale. You can also just sign up as a new organizer or attendee.

## Tests

```
cd server
npm test
```

These run against a real Postgres database (`eventhub_test`). I didn't want to mock the database here, because the bits I most wanted to test - the row lock and the unique index - only exist in Postgres. The test setup recreates the tables and truncates them before each test, so make sure `TEST_DATABASE_URL` isn't pointing at anything important.

What's covered (20 tests):

- registering twice for the same event gets a 409, and 8 parallel requests from the same person only create one registration
- full events reject new registrations, canceling frees the place up again, and capacity can't be edited below the number of people already registered
- 15 people registering at the same moment for 3 places - exactly 3 get in, 12 get a 409
- ownership: another organizer can't edit, cancel or view the attendees of my event, an attendee can't cancel someone else's registration, organizers can't register and attendees can't create events
- drafts and canceled events don't show up in the public list, and a draft is a 404 for anyone except its organizer
- validation, plus a time zone check (18:30 Europe/London in July should be stored as 17:30 UTC)

I wanted to be sure the concurrency test would actually catch a problem, and not just pass by luck. So I removed the `lock: transaction.LOCK.UPDATE` option (which makes Sequelize add `FOR UPDATE` to the query) from `lockEventById` in `server/src/repositories/event.repository.ts` and ran it again. It failed every time, with 8-10 of the 15 people getting into a 3-place event. With the lock back in, it passes. The double-submit test still passed without the lock, because the unique index stops that case on its own.

## Data model

Three tables, defined as Sequelize models in `server/src/models/`.

**users** - `id`, `name`, `email` (unique, stored lowercase), `password_hash` (bcrypt), `role` (`organizer` or `attendee`), `created_at`.

**events** - `id`, `organizer_id` -> users, `title`, `description`, `starts_at`, `timezone`, `venue`, `capacity` (at least 1), `status` (`draft`, `published` or `canceled`), `created_at`, `updated_at`.

- `starts_at` is the absolute moment the event starts (`timestamptz`, so UTC in practice). `timezone` is the IANA name the organizer picked, like `Europe/London`. The organizer types a local time + time zone in the form, the API converts it to UTC with Luxon, and it gets shown back in the event's own time zone. That way 7pm in London stays 7pm in London, no matter where the person viewing it is.
- Indexed on `(status, starts_at)` for the public list and on `organizer_id` for the dashboard.

**registrations** - `id`, `event_id` -> events, `user_id` -> users, `status` (`active` or `canceled`), `created_at`, `canceled_at`.

- Canceling doesn't delete the row, it sets `status = canceled` and `canceled_at`. So the attendee can still see it on "My tickets" and there's a bit of history.
- There's a partial unique index on `(event_id, user_id) where status = 'active'`. One person can only have one active registration per event, but they can cancel and sign up again later.
- The number of places taken isn't stored anywhere, it's always counted from the active registrations. That way it can't get out of sync.

The statuses are Postgres enums, so the database itself won't accept a status that doesn't exist.

## Key decisions

**The capacity constraint / overselling.** This was the main thing to get right. Registering runs in a transaction that first locks the event row (`SELECT ... FOR UPDATE`, through Sequelize's `lock: transaction.LOCK.UPDATE`). Then it checks the status, counts the active registrations, compares that to the capacity and only then inserts. If two people go for the last place at the same moment, the second request waits on the lock until the first one commits, then counts again and gets a "this event is full" 409. Editing an event takes the same lock, so an organizer can't lower the capacity below the current count while someone is registering at the same time.

I went with a row lock instead of something like a `places_left` counter or optimistic retries, because it's simple and easy to reason about. The lock is per event, so busy events don't slow down other events.

**Duplicates** are checked twice. The service checks first and gives a friendly message. If two requests from the same person still race past that check, the partial unique index rejects the second one and the error handler turns it into a 409.

**Permissions are checked on the server.** Every write route has `requireRole(...)`, and the services check ownership (`event.organizerId !== user.id` -> 403). The frontend only hides buttons you can't use, it isn't trusted for anything.

**Layers.** route -> controller -> service -> repository. Services hold the business rules and don't know about HTTP. Repositories hold all the Sequelize queries, so the services read like the rules from the brief.

**Real database in tests.** The lock and the unique index only exist in Postgres, so mocking the database would have skipped the exact things I wanted to test.

### Assumptions

- A user is either an organizer or an attendee, not both. Organizers can't register for events and attendees can't create them.
- New events can't start in the past. Registering and canceling a registration close once the event has started.
- Drafts are only visible to their organizer (anyone else gets a 404). Published events show up in the public list until they start.
- Canceled events stay visible (so people with an old link see what happened), but they can't be edited, registered for or brought back.
- An event can't go back to draft once people have registered for it. The organizer should cancel it instead.
- Canceling an event leaves the registrations as they are. Attendees see the event as canceled on their tickets page.

### Trade-offs and shortcuts

- **Tables come from `sequelize.sync()`**, not from migration files. It's fine for a project like this, but a real app would need proper migrations so the schema can change without dropping data.
- **The JWT is kept in localStorage** and lasts 7 days. It's simple, but an httpOnly cookie would be safer against XSS. There's also no refresh token or way to revoke a token.
- **No pagination or search** on the events list. With a small number of events it doesn't matter, but it would with a lot.
- **Tests are backend only.** I checked the frontend flows by hand in the browser, but there are no frontend or end-to-end tests.
- **No emails** - nobody is notified when they register or when an event gets canceled.

## What's done and what's not

Done:

- organizer and attendee accounts, with roles and ownership checked by the API
- organizers can create, edit and cancel events (title, description, start time with time zone, venue, capacity, status)
- attendees can browse published events, register and cancel
- capacity can't be lowered below the active registrations, and concurrent registrations can't oversell
- organizer dashboard (my events, how full they are, attendee list) and attendee dashboard (upcoming, past and canceled tickets)
- loading, empty and error states on every page, and field-level validation errors in the forms
- 20 backend tests covering duplicates, capacity, ownership, concurrency, visibility, validation and time zones

Not done / what I'd improve with more time:

- proper migrations instead of `sync()`
- a waitlist for full events, so a canceled place goes to the next person
- email confirmations, and emails to attendees when an event is canceled or changed
- pagination, search and filters (by date, location) on the events list
- frontend tests (React Testing Library) and an end-to-end test of the main flow
- auth token in an httpOnly cookie, plus password reset
- deploying it somewhere so it can be tried without setting it up locally

## Project structure

### Backend

A request goes route -> controller -> service -> repository -> Sequelize model.

```
server/
  src/
    routes/             URLs and middleware, nothing else
    controllers/        read the request, validate it, call a service, send the response
    services/           the business rules (capacity, ownership, status changes, transactions)
    repositories/       all the database queries live here (Sequelize)
    models/             Sequelize models (User, Event, Registration), their indexes and associations
    validators/         zod schemas for request bodies
    mappers/            turn query results into what the API returns
    middleware/         auth (requireRole etc.) and the error handler
    utils/              http errors, jwt, date/time zone helpers
    types/              shared types + adding req.user to Express
    db/sequelize.ts     the Sequelize connection
    app.ts              express app setup (also used by the tests)
    index.ts            starts the server
    config.ts           reads .env
  scripts/              create-db, migrate, seed
  tests/
```

### Frontend

```
client/src/
  main.tsx              entry point, wraps the app in the redux Provider and router
  App.tsx               all routes in one place
  styles.css            all the styling, one plain css file
  pages/                one file per screen (organizer ones are in pages/organizer/)
  components/           reusable bits like Layout, ProtectedRoute, EventForm
    common/             small UI pieces: Loading, Notice, Tag, DateBlock...
  services/             API calls with axios (one file per area + the shared axios instance)
  store/                redux store and slices: auth, events, registrations, organizer
                        (+ typed hooks and a typed createAsyncThunk helper)
  hooks/                useAuth
  utils/                date formatting, API error handling, token storage
  types/                shared types
```

How data flows on the frontend:

- `services/http.ts` is a single axios instance with `baseURL: '/api'` and an interceptor that adds the `Authorization` header. The other files in `services/` are just small functions like `getEvent(id)` or `registerForEvent(eventId)` that return the response data.
- Each slice in `store/` has `createAsyncThunk` actions that call those services, and keeps the data (`items`, `data` or `mine` for your own tickets), a `status` (idle / loading / succeeded / failed) and an `error`. If a request fails, the thunk turns the axios error into a simple `{ message, fields }` object, so the forms can show errors next to each field.
- Pages dispatch a fetch when they mount and read from the store with `useAppSelector`. After an action like registering, the page fetches the event again, so the places left are always the real number from the server. That includes when it failed because someone else took the last place.
- Logging out dispatches `loggedOut`, and every slice clears its data on that action, so nothing from the previous user is left behind.
- The token is saved to localStorage whenever it changes. On a page refresh, `App` sees a token with no user and fetches `/auth/me` to restore the session.
