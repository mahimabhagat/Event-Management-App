import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CapacityBar, EmptyState, ErrorState, Loading, Tag } from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAttendees } from '../../store/organizerSlice';
import { formatEventTime, formatTimestamp } from '../../utils/format';

export default function AttendeesPage() {
  const eventId = Number(useParams().id);
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.organizer.attendees);

  useEffect(() => {
    dispatch(fetchAttendees(eventId));
  }, [dispatch, eventId]);

  if (status === 'failed') return <ErrorState message={error!} onRetry={() => dispatch(fetchAttendees(eventId))} />;
  if (!data || data.event.id !== eventId) return <Loading />;

  const { event, attendees } = data;

  return (
    <>
      <Link to="/organizer" className="back">
        &larr; Your events
      </Link>
      <h1 className="page-title">
        {event.title} <Tag status={event.status} />
      </h1>
      <p className="lede">{formatEventTime(event.startsAt, event.timezone)}</p>

      <div className="summary">
        <CapacityBar used={event.registeredCount} total={event.capacity} />
        <span>
          {event.registeredCount} registered, {event.spotsLeft} of {event.capacity} places left
        </span>
      </div>

      {attendees.length === 0 ? (
        <EmptyState title="Nobody has registered yet." />
      ) : (
        <div className="table-scroll">
          <table className="tbl">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((a) => (
                <tr key={a.registrationId}>
                  <td>{a.name}</td>
                  <td>
                    <a href={`mailto:${a.email}`}>{a.email}</a>
                  </td>
                  <td className="nowrap">{formatTimestamp(a.registeredAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
