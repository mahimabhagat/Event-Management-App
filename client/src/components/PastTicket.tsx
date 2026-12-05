import { Link } from 'react-router-dom';
import { DateBlock } from './common';
import type { MyRegistration } from '../types';
import { formatTimestamp } from '../utils/format';

function describe(registration: MyRegistration) {
  if (registration.status === 'canceled') return `You canceled on ${formatTimestamp(registration.canceledAt!)}`;
  if (registration.event.status === 'canceled') return 'Canceled by the organizer';
  return 'Already happened';
}

export default function PastTicket({ registration }: { registration: MyRegistration }) {
  const { event } = registration;

  return (
    <li className="listing-row">
      <DateBlock iso={event.startsAt} timeZone={event.timezone} muted />
      <div className="listing-main">
        <Link to={`/events/${event.id}`} className="listing-title">
          {event.title}
        </Link>
        <div className="listing-meta">{describe(registration)}</div>
      </div>
    </li>
  );
}
