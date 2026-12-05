import { Link } from 'react-router-dom';
import { DateBlock } from './common';
import type { EventItem } from '../types';
import { formatClock, placesLeft } from '../utils/format';

export default function EventListItem({ event }: { event: EventItem }) {
  const soldOut = event.spotsLeft === 0;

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
      </div>
      <div className={soldOut ? 'listing-places sold-out' : 'listing-places'}>{placesLeft(event.spotsLeft)}</div>
    </li>
  );
}
