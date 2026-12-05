import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EventForm from '../../components/EventForm';
import { ErrorState, Loading } from '../../components/common';
import { fetchEvent } from '../../store/eventsSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { cancelEvent, updateEvent } from '../../store/organizerSlice';
import type { ApiError, EventDetail, EventFormValues } from '../../types';

function toFormValues(event: EventDetail): EventFormValues {
  return {
    title: event.title,
    description: event.description,
    startsLocal: event.startsLocal,
    timezone: event.timezone,
    venue: event.venue,
    capacity: event.capacity,
    status: event.status,
  };
}

export default function EditEventPage() {
  const eventId = Number(useParams().id);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: event, status, error: loadError } = useAppSelector((state) => state.events.current);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    dispatch(fetchEvent(eventId));
  }, [dispatch, eventId]);

  async function handleSubmit(values: EventFormValues) {
    setSaving(true);
    setError(null);

    const result = await dispatch(updateEvent({ id: eventId, payload: { ...values, capacity: Number(values.capacity) } }));
    if (updateEvent.fulfilled.match(result)) {
      navigate('/organizer', { state: { notice: 'Event updated.' } });
    } else {
      setError(result.payload ?? { message: 'Could not save the event', fields: {} });
      setSaving(false);
    }
  }

  async function handleCancelEvent() {
    if (!confirm('Cancel this event? Attendees will see it as canceled and this cannot be undone.')) return;
    setSaving(true);
    setError(null);

    const result = await dispatch(cancelEvent(eventId));
    if (cancelEvent.fulfilled.match(result)) {
      navigate('/organizer', { state: { notice: 'Event canceled.' } });
    } else {
      setError(result.payload ?? { message: 'Could not cancel the event', fields: {} });
      setSaving(false);
    }
  }

  if (status === 'failed') return <ErrorState message={loadError!} />;
  if (!event || event.id !== eventId) return <Loading />;
  if (!event.isOwner) return <ErrorState message="You can only edit your own events." />;
  if (event.status === 'canceled') return <ErrorState message="This event is canceled and can no longer be edited." />;

  return (
    <div className="narrow narrow-wide">
      <Link to="/organizer" className="back">
        &larr; Your events
      </Link>
      <h1 className="page-title">Edit event</h1>
      <EventForm
        initialValues={toFormValues(event)}
        registeredCount={event.registeredCount}
        submitLabel="Save changes"
        saving={saving}
        error={error}
        onSubmit={handleSubmit}
        extraActions={
          <button type="button" className="btn btn-plain btn-danger" onClick={handleCancelEvent} disabled={saving}>
            Cancel event
          </button>
        }
      />
    </div>
  );
}
