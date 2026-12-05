import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EventForm from '../../components/EventForm';
import { useAppDispatch } from '../../store/hooks';
import { createEvent } from '../../store/organizerSlice';
import type { ApiError, EventFormValues } from '../../types';
import { browserTimeZone } from '../../utils/format';

const blankEvent: EventFormValues = {
  title: '',
  description: '',
  startsLocal: '',
  timezone: browserTimeZone(),
  venue: '',
  capacity: 20,
  status: 'draft',
};

export default function NewEventPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function handleSubmit(values: EventFormValues) {
    setSaving(true);
    setError(null);

    const result = await dispatch(createEvent({ ...values, capacity: Number(values.capacity) }));
    if (createEvent.fulfilled.match(result)) {
      navigate('/organizer', { state: { notice: 'Event created.' } });
    } else {
      setError(result.payload ?? { message: 'Could not create the event', fields: {} });
      setSaving(false);
    }
  }

  return (
    <div className="narrow narrow-wide">
      <Link to="/organizer" className="back">
        &larr; Your events
      </Link>
      <h1 className="page-title">New event</h1>
      <EventForm initialValues={blankEvent} submitLabel="Create event" saving={saving} error={error} onSubmit={handleSubmit} />
    </div>
  );
}
