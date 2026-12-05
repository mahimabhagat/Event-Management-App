import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FieldError, Notice } from '../components/common';
import { signup } from '../store/authSlice';
import { useAppDispatch } from '../store/hooks';
import type { ApiError, SignupRequest } from '../types';

export default function SignupPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<SignupRequest>({ name: '', email: '', password: '', role: 'attendee' });
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fieldErrors = error?.fields ?? {};

  const updateField = (field: keyof SignupRequest) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await dispatch(signup(form));
    if (signup.fulfilled.match(result)) {
      navigate(result.payload.user.role === 'organizer' ? '/organizer' : '/', { replace: true });
    } else {
      setError(result.payload ?? { message: 'Sign up failed', fields: {} });
      setSubmitting(false);
    }
  }

  return (
    <div className="narrow auth">
      <h1 className="page-title">Sign up</h1>
      {error && <Notice kind="error">{error.message}</Notice>}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Your name
          <input value={form.name} onChange={updateField('name')} required />
          <FieldError message={fieldErrors.name} />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={updateField('email')} required />
          <FieldError message={fieldErrors.email} />
        </label>
        <label>
          <span>
            Password <span className="hint">(8+ characters)</span>
          </span>
          <input type="password" value={form.password} onChange={updateField('password')} minLength={8} required />
          <FieldError message={fieldErrors.password} />
        </label>

        <div className="radios">
          <label>
            <input type="radio" name="role" value="attendee" checked={form.role === 'attendee'} onChange={updateField('role')} />
            I want to go to events
          </label>
          <label>
            <input type="radio" name="role" value="organizer" checked={form.role === 'organizer'} onChange={updateField('role')} />
            I'm organizing events
          </label>
        </div>

        <button className="btn" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p className="small muted">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
