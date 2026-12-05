import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Notice } from '../components/common';
import { login } from '../store/authSlice';
import { useAppDispatch } from '../store/hooks';

const DEMO_USERS = ['priya@example.com', 'marcus@example.com', 'sam@example.com', 'ana@example.com'];
const DEMO_PASSWORD = 'password123';

export default function LoginPage() {
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      navigate(from ?? (result.payload.user.role === 'organizer' ? '/organizer' : '/'), { replace: true });
    } else {
      setError(result.payload?.message ?? 'Login failed');
      setSubmitting(false);
    }
  }

  function fillDemoUser(demoEmail: string) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
  }

  return (
    <div className="narrow auth">
      <h1 className="page-title">Log in</h1>
      {error && <Notice kind="error">{error}</Notice>}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button className="btn" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="small muted">
        New here? <Link to="/signup">Create an account</Link>
      </p>

      <div className="demo">
        <p className="small muted">
          Test accounts, password is <code>{DEMO_PASSWORD}</code>:
        </p>
        <ul>
          {DEMO_USERS.map((u) => (
            <li key={u}>
              <button type="button" className="link-btn" onClick={() => fillDemoUser(u)}>
                {u}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
