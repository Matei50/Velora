import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

const MIN_PASSWORD_LENGTH = 10;
const MAX_PASSWORD_BYTES = 72;

function validate({ displayName, password }) {
  if (!displayName.trim()) {
    return 'Enter your name.';
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return 'Password is too long. Use a shorter one, or fewer accented letters and emoji.';
  }

  return '';
}

function getErrorMessage({ code, message }) {
  switch (code) {
    case 'BAD_USER_INPUT':
      // The API uses the same code for duplicate emails and invalid input
      return message === 'This email address is already in use.'
        ? 'An account with this email already exists.'
        : 'Check your details and make sure the email address is valid.';
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
      return 'Could not reach the server. Please try again in a moment.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange({ target: { name, value } }) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationError = validate(form);
    setError(validationError);
    if (validationError) return;

    setIsSubmitting(true);

    try {
      await register(form);
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <div className="auth-content">
        <h1>Create your account</h1>
        <p className="auth-intro">
          Record your runs, rides and walks, set a distance to aim for, and see how your friends
          are doing.
        </p>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <form method="post" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="displayName">Name</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              autoComplete="nickname"
              required
              value={form.displayName}
              onChange={handleChange}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              aria-describedby="password-hint"
              required
              value={form.password}
              onChange={handleChange}
            />
            <p id="password-hint">At least {MIN_PASSWORD_LENGTH} characters</p>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </div>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
