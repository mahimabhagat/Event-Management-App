import { Link } from 'react-router-dom';
import { CapacityBar, Tag } from './common';
import type { EventItem } from '../types';
import { formatEventTime } from '../utils/format';

export default function OrganizerEventsTable({ events }: { events: EventItem[] }) {
  return (
    <div className="table-scroll">
      <table className="tbl">
        <thead>
          <tr>
            <th>Event</th>
            <th>Date</th>
            <th>Status</th>
            <th>Registered</th>
            <th className="r">Capacity</th>
            <th className="r">Left</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {events.map((ev) => (
            <tr key={ev.id} className={ev.status === 'canceled' ? 'row-dim' : undefined}>
              <td>
                <Link to={`/events/${ev.id}`}>{ev.title}</Link>
              </td>
              <td className="nowrap">{formatEventTime(ev.startsAt, ev.timezone)}</td>
              <td>
                <Tag status={ev.hasStarted && ev.status === 'published' ? 'past' : ev.status} />
              </td>
              <td>
                <CapacityBar used={ev.registeredCount} total={ev.capacity} />
              </td>
              <td className="r">{ev.capacity}</td>
              <td className="r">{ev.spotsLeft}</td>
              <td className="actions">
                <Link to={`/organizer/events/${ev.id}/attendees`}>attendees</Link>
                {ev.status !== 'canceled' && <Link to={`/organizer/events/${ev.id}/edit`}>edit</Link>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
