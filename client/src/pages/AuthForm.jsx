import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

// Used for both pages: mode is "login" or "signup".
export default function AuthForm({ mode, onSuccess }) {
  const isSignup = mode === 'signup';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api(`/${mode}`, { method: 'POST', body: { email, password } });
      onSuccess(data.user);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <main className="card">
      <h1>{isSignup ? 'Create account' : 'Log in'}</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {isSignup && <p className="hint">At least 8 characters</p>}

        {error && <p className="error" role="alert">{error}</p>}

        <button disabled={submitting}>{isSignup ? 'Sign up' : 'Log in'}</button>
      </form>
      <p>
        {isSignup ? 'Already have an account? ' : 'New here? '}
        <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Create an account'}</Link>
      </p>
    </main>
  );
}
