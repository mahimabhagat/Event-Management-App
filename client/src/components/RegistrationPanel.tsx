import { Link, useLocation } from 'react-router-dom';
import type { EventDetail, User } from '../types';
import { formatTimestamp } from '../utils/format';

interface RegistrationPanelProps {
  event: EventDetail;
  user: User | null;
  busy: boolean;
  onRegister: () => void;
  onCancelRegistration: () => void;
}

export default function RegistrationPanel({ event, user, busy, onRegister, onCancelRegistration }: RegistrationPanelProps) {
  const location = useLocation();

  if (event.isOwner) {
    return (
      <div className="stack">
        <Link to={`/organizer/events/${event.id}/edit`} className="btn">
          Edit event
        </Link>
        <Link to={`/organizer/events/${event.id}/attendees`} className="btn btn-plain">
          Attendees ({event.registeredCount})
        </Link>
      </div>
    );
  }

  if (event.status === 'canceled') {
    return <p className="aside-note">The organizer canceled this event.</p>;
  }

  if (event.myRegistration) {
    return (
      <div className="stack">
        <p className="aside-note going">
          You're going. Registered {formatTimestamp(event.myRegistration.registeredAt)}.
        </p>
        {!event.hasStarted && (
          <button className="btn btn-plain btn-danger" onClick={onCancelRegistration} disabled={busy}>
            {busy ? 'Canceling...' : 'Cancel my place'}
          </button>
        )}
      </div>
    );
  }

  if (event.hasStarted) {
    return <p className="aside-note">This one has already started.</p>;
  }

  if (!user) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className="btn">
        Log in to register
      </Link>
    );
  }

  if (user.role !== 'attendee') {
    return <p className="aside-note">You're logged in as an organizer, so you can't register.</p>;
  }

  if (event.spotsLeft === 0) {
    return (
      <button className="btn" disabled>
        Sold out
      </button>
    );
  }

  return (
    <button className="btn" onClick={onRegister} disabled={busy}>
      {busy ? 'Registering...' : 'Register'}
    </button>
  );
}
