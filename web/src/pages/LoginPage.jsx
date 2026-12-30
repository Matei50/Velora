import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

function getErrorMessage({ code }) {
  switch (code) {
    case 'UNAUTHENTICATED':
      return 'Incorrect email or password.';
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
      return 'Could not reach the server. Please try again in a moment.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError('');
    setIsSubmitting(true);

    try {
      // AuthLayout redirects to the dashboard once the session is set
      await login({ email, password });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <div className="auth-content">
        <h1>Log in</h1>
        <p className="auth-intro">
          Record your runs, rides and walks, set a distance to aim for, and see how your friends
          are doing.
        </p>

        {location.state?.registered && !error && (
          <p className="auth-notice" role="status">Your account was created. You can now log in.</p>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <form method="post" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>
      </div>

      <p className="auth-switch">
        New to Velora? <Link to="/register">Create an account</Link>
      </p>
    </>
  );
}
