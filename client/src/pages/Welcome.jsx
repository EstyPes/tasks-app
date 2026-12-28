import { useState } from 'react';
import { api } from '../api.js';

// Placeholder page. Boards will go here in a later feature.
export default function Welcome({ user, onLogout }) {
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');
    try {
      await api('/logout', { method: 'POST' });
      onLogout();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="card">
      <h1>Welcome!</h1>
      <p>You are logged in as {user.email}.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={handleLogout}>Log out</button>
    </main>
  );
}
