import { Link } from 'react-router-dom';
import { DateBlock } from './common';
import type { MyRegistration } from '../types';
import { formatClock, formatTimestamp } from '../utils/format';

interface Props {
  registration: MyRegistration;
  canceling: boolean;
  onCancel: (registration: MyRegistration) => void;
}

export default function UpcomingTicket({ registration, canceling, onCancel }: Props) {
  const { event } = registration;

  return (
    <li className="listing-row">
      <DateBlock iso={event.startsAt} timeZone={event.timezone} />
      <div className="listing-main">
        <Link to={`/events/${event.id}`} className="listing-title">
          {event.title}
        </Link>
        <div className="listing-meta">
          {formatClock(event.startsAt, event.timezone)} &middot; {event.venue}
        </div>
        <div className="listing-meta small">registered {formatTimestamp(registration.registeredAt)}</div>
      </div>
      <button className="btn btn-plain btn-small btn-danger" onClick={() => onCancel(registration)} disabled={canceling}>
        {canceling ? 'Canceling...' : 'Cancel'}
      </button>
    </li>
  );
}
