import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import '../styles/header.css';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const name = user.profile?.displayName ?? user.email;

  return (
    <>
      <header className="app-header">
        <Link to="/dashboard" className="app-logo">
          <svg width="27" height="24" viewBox="0 0 27 24" aria-hidden="true">
            <path d="M0 0h3v12H0zM4 4h3v12H4zM8 8h3v12H8zM12 12h3v12h-3zM16 8h3v12h-3zM20 4h3v12h-3z" />
            <path className="app-logo-marker" d="M24 0h3v12h-3z" />
          </svg>
          Velora
        </Link>

        {/* Disabled controls have no page or API yet */}
        <nav className="app-nav" aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/feed">Feed</NavLink>
          <button type="button" disabled>Activities</button>
          <NavLink to="/challenges">Challenges</NavLink>
        </nav>

        <div className="app-actions">
          <button type="button" className="app-icon" aria-label="Search" disabled>
            <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
          </button>
          <button type="button" className="app-icon" aria-label="Notifications" disabled>
            <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 17h14l-2-3V10a5 5 0 0 0-10 0v4zM10 20.5h4" />
            </svg>
          </button>
          <Link to="/profile" className="avatar-link" aria-label={`Your profile, ${name}`}>
            <Avatar className="avatar-you" name={name} imageUrl={user.profile?.imageUrl} />
          </Link>
          <button type="button" className="app-logout" onClick={logout}>Log out</button>
          <button type="button" className="app-record" disabled>Record activity</button>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}
