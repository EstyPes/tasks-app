import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api } from './api.js';
import AuthForm from './pages/AuthForm.jsx';
import Welcome from './pages/Welcome.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // On page load, ask the server whether we're already logged in.
  useEffect(() => {
    api('/me')
      .then((data) => setUser(data.user))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="card">Loading...</main>;
  if (error) return <main className="card error" role="alert">{error}</main>;

  // The keys give each page its own form, so typed text and errors don't carry over.
  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <Welcome user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <AuthForm key="login" mode="login" onSuccess={setUser} />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/" replace /> : <AuthForm key="signup" mode="signup" onSuccess={setUser} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
