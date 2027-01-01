import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import DotMenu from '../components/DotMenu.jsx';
import Lists from '../components/Lists.jsx';

// One board and its lists.
export default function Board({ onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null); // null until it has loaded
  const [newName, setNewName] = useState(null); // null when not renaming
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function showError(err) {
    if (err.status === 401) onLogout(); // the session ended, so go back to login
    else setError(err.message);
  }

  useEffect(() => {
    api(`/boards/${id}`)
      .then((data) => setBoard(data.board))
      .catch(showError);
  }, [id]);

  async function handleRename(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = await api(`/boards/${id}`, { method: 'PATCH', body: { name: newName } });
      setBoard(data.board);
      setNewName(null);
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${board.name}"? This can't be undone.`)) return;
    setError('');
    setSaving(true);
    try {
      await api(`/boards/${id}`, { method: 'DELETE' });
      navigate('/', { replace: true });
    } catch (err) {
      showError(err);
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <Link className="back-button" to="/">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 12H5M11 6l-6 6 6 6" />
        </svg>
        All boards
      </Link>
      {error && <p className="error" role="alert">{error}</p>}
      {!board && !error && <p>Loading...</p>}

      {board && (
        <>
          <header className={`board-banner board-${board.color}`}>
            <h1>{board.name}</h1>
            <DotMenu label="Board options">
              {(close) => (
                <>
                  <button
                    disabled={saving}
                    onClick={() => {
                      close();
                      setNewName(board.name);
                    }}
                  >
                    Rename
                  </button>
                  <button
                    className="danger"
                    disabled={saving}
                    onClick={() => {
                      close();
                      handleDelete();
                    }}
                  >
                    Delete
                  </button>
                </>
              )}
            </DotMenu>
          </header>

          {newName !== null && (
            <form className="inline-form" onSubmit={handleRename}>
              <input
                aria-label="Board name"
                autoFocus
                required
                maxLength={100}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <button disabled={saving}>Save</button>
              <button type="button" disabled={saving} onClick={() => setNewName(null)}>Cancel</button>
            </form>
          )}

          <Lists key={board.id} boardId={board.id} color={board.color} onLogout={onLogout} />
        </>
      )}
    </main>
  );
}
