import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      <header className="masthead">
        <div className="wrap masthead-inner">
          <Link to="/" className="logo">
            Turnout
          </Link>
          <nav className="nav">
            <NavLink to="/" end>
              What's on
            </NavLink>
            {user?.role === 'attendee' && <NavLink to="/my-tickets">My tickets</NavLink>}
            {user?.role === 'organizer' && <NavLink to="/organizer">Your events</NavLink>}
          </nav>
          <div className="who">
            {user ? (
              <>
                <span className="who-name">{user.name}</span>
                <button className="link-btn" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/signup">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="wrap main">
        <Outlet />
      </main>
    </>
  );
}
