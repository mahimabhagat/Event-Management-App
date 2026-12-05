import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import RegistrationPanel from '../components/RegistrationPanel';
import { DateBlock, ErrorState, Loading, Notice, Tag, type NoticeKind } from '../components/common';
import { useAuth } from '../hooks/useAuth';
import { fetchEvent } from '../store/eventsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { cancelRegistration, registerForEvent } from '../store/registrationsSlice';
import type { ApiError } from '../types';
import { formatEventTime, placesLeft } from '../utils/format';

export default function EventDetailsPage() {
  const eventId = Number(useParams().id);
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { data: event, status, error } = useAppSelector((state) => state.events.current);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: NoticeKind; text: string } | null>(null);

  // refetch when the user changes too - the response includes "your registration"
  useEffect(() => {
    dispatch(fetchEvent(eventId));
  }, [dispatch, eventId, user?.id]);

  async function runAction(action: () => Promise<unknown>, successText: string) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      setNotice({ kind: 'success', text: successText });
    } catch (err) {
      setNotice({ kind: 'error', text: (err as ApiError).message });
    } finally {
      setBusy(false);
      // reload either way, e.g. if it failed because the event just filled up
      dispatch(fetchEvent(eventId));
    }
  }

  function handleRegister() {
    runAction(() => dispatch(registerForEvent(eventId)).unwrap(), "You're in. See you there!");
  }

  function handleCancelRegistration() {
    const registration = event?.myRegistration;
    if (!registration || !confirm('Cancel your place at this event?')) return;
    runAction(() => dispatch(cancelRegistration(registration.id)).unwrap(), 'Your registration was canceled.');
  }

  if (status === 'failed') return <ErrorState message={error!} onRetry={() => dispatch(fetchEvent(eventId))} />;
  if (!event) return <Loading />;

  return (
    <>
      <Link to="/" className="back">
        &larr; Back to events
      </Link>

      <div className="event-head">
        <DateBlock iso={event.startsAt} timeZone={event.timezone} muted={event.status === 'canceled'} />
        <div>
          <h1 className="page-title">
            {event.title} {event.status !== 'published' && <Tag status={event.status} />}
          </h1>
          <p className="lede">Hosted by {event.organizerName}</p>
        </div>
      </div>

      {notice && (
        <Notice kind={notice.kind} onClose={() => setNotice(null)}>
          {notice.text}
        </Notice>
      )}

      <div className="event-body">
        <div className="prose">{event.description}</div>

        <aside className="ticket">
          <div className="ticket-row">
            <span className="ticket-label">When</span>
            {formatEventTime(event.startsAt, event.timezone)}
            <span className="ticket-sub">{event.timezone}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Where</span>
            {event.venue}
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Places</span>
            <span className={event.spotsLeft === 0 ? 'sold-out' : undefined}>{placesLeft(event.spotsLeft)}</span>
            <span className="ticket-sub">capacity {event.capacity}</span>
          </div>
          <div className="ticket-action">
            <RegistrationPanel
              event={event}
              user={user}
              busy={busy}
              onRegister={handleRegister}
              onCancelRegistration={handleCancelRegistration}
            />
          </div>
        </aside>
      </div>
    </>
  );
}
