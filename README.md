# Turnout

My take on the event management task. Organizers can create and manage events, attendees can find them and register.

Stack: React + Vite + Redux Toolkit for the frontend, Express 5 for the API, Postgres with Sequelize as the ORM. Everything is in TypeScript.

## Getting it running

You'll need Node 22+ and a local Postgres. I used Node 24 and Postgres 17.

Backend first:

```
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `server/.env` and fill in your Postgres username/password in both `DATABASE_URL` and `TEST_DATABASE_URL`, and put any random string in `JWT_SECRET`. Then:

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
