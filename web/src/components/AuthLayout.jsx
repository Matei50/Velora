import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import AuthTrack from './AuthTrack.jsx';
import '../styles/auth.css';

export default function AuthLayout() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth">
      <section className="auth-track">
        <AuthTrack />
        <p className="auth-headline">
          <span>Every</span> <br />
          <span>move</span> <br />
          <span>matters</span>
        </p>
      </section>

      <main className="auth-panel">
        <p className="auth-logo">
          <svg width="27" height="24" viewBox="0 0 27 24" aria-hidden="true">
            <path d="M0 0h3v12H0zM4 4h3v12H4zM8 8h3v12H8zM12 12h3v12h-3zM16 8h3v12h-3zM20 4h3v12h-3z" />
            <path className="auth-logo-marker" d="M24 0h3v12h-3z" />
          </svg>
          Velora
        </p>

        <Outlet />
      </main>
    </div>
  );
}
