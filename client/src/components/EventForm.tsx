import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { FieldError, Notice } from './common';
import type { ApiError, EventFormValues } from '../types';
import { allTimeZones } from '../utils/format';

interface EventFormProps {
  initialValues: EventFormValues;
  submitLabel: string;
  saving: boolean;
  error?: ApiError | null;
  registeredCount?: number;
  onSubmit: (values: EventFormValues) => void;
  extraActions?: ReactNode;
}

export default function EventForm({
  initialValues,
  submitLabel,
  saving,
  error,
  registeredCount = 0,
  onSubmit,
  extraActions,
}: EventFormProps) {
  const [values, setValues] = useState(initialValues);
  const timeZones = useMemo(allTimeZones, []);
  const fieldErrors = error?.fields ?? {};

  const updateField = (field: keyof EventFormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit(values);
  }

  return (
    <>
      {error && <Notice kind="error">{error.message}</Notice>}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <label>
          Title
          <input value={values.title} onChange={updateField('title')} maxLength={150} />
          <FieldError message={fieldErrors.title} />
        </label>

        <label>
          Description
          <textarea rows={7} value={values.description} onChange={updateField('description')} />
          <FieldError message={fieldErrors.description} />
        </label>

        <div className="row2">
          <label>
            Starts at
            <input type="datetime-local" value={values.startsLocal} onChange={updateField('startsLocal')} />
            <FieldError message={fieldErrors.startsLocal} />
          </label>
          <label>
            Time zone
            <select value={values.timezone} onChange={updateField('timezone')}>
              {timeZones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.timezone} />
          </label>
        </div>

        <label>
          Venue or location
          <input value={values.venue} onChange={updateField('venue')} placeholder="e.g. 12 Old Street, London - or Online" />
          <FieldError message={fieldErrors.venue} />
        </label>

        <div className="row2">
          <label>
            Capacity
            <input
              type="number"
              min={Math.max(1, registeredCount)}
              step={1}
              value={values.capacity}
              onChange={updateField('capacity')}
            />
            {registeredCount > 0 && (
              <span className="hint">{registeredCount} already registered, so it can't go lower than that.</span>
            )}
            <FieldError message={fieldErrors.capacity} />
          </label>
          <label>
            Status
            <select value={values.status} onChange={updateField('status')}>
              <option value="draft">Draft - only you can see it</option>
              <option value="published">Published</option>
            </select>
            <FieldError message={fieldErrors.status} />
          </label>
        </div>

        <div className="form-actions">
          <button className="btn" disabled={saving}>
            {saving ? 'Saving...' : submitLabel}
          </button>
          {extraActions}
        </div>
      </form>
    </>
  );
}
