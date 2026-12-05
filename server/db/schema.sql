create table if not exists users (
  id            serial primary key,
  name          text not null,
  email         text not null,
  password_hash text not null,
  role          text not null check (role in ('organizer', 'attendee')),
  created_at    timestamptz not null default now()
);

create unique index if not exists users_email_unique on users (lower(email));

create table if not exists events (
  id           serial primary key,
  organizer_id integer not null references users(id),
  title        text not null,
  description  text not null,
  starts_at    timestamptz not null,
  -- IANA name, e.g. Europe/London. starts_at is the absolute instant,
  -- timezone is what we use to display it the way the organizer entered it.
  timezone     text not null,
  venue        text not null,
  capacity     integer not null check (capacity > 0),
  status       text not null default 'draft' check (status in ('draft', 'published', 'canceled')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists events_listing_idx on events (status, starts_at);
create index if not exists events_organizer_idx on events (organizer_id);

create table if not exists registrations (
  id          serial primary key,
  event_id    integer not null references events(id) on delete cascade,
  user_id     integer not null references users(id),
  status      text not null default 'active' check (status in ('active', 'canceled')),
  created_at  timestamptz not null default now(),
  canceled_at timestamptz
);

-- One active registration per attendee per event. Canceled rows are kept as
-- history, so someone can cancel and sign up again later.
create unique index if not exists registrations_one_active
  on registrations (event_id, user_id)
  where status = 'active';

create index if not exists registrations_user_idx on registrations (user_id);
