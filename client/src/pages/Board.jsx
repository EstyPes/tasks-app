import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { COLORS } from '../colors.js';

// One board. Lists will go here in a later feature.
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

  // Saves a new name or color. Returns true if it worked.
  async function save(changes) {
    setError('');
    setSaving(true);
    try {
      const data = await api(`/boards/${id}`, { method: 'PATCH', body: changes });
      setBoard(data.board);
      return true;
    } catch (err) {
      showError(err);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleRename(event) {
    event.preventDefault();
    if (await save({ name: newName })) setNewName(null);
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
      <p><Link to="/">← All boards</Link></p>
      {error && <p className="error" role="alert">{error}</p>}
      {!board && !error && <p>Loading...</p>}

      {board && (
        <>
          <header className={`board-banner board-${board.color}`}>
            <h1>{board.name}</h1>
          </header>

          {newName === null ? (
            <div className="actions">
              <button disabled={saving} onClick={() => setNewName(board.name)}>Rename</button>
              <button className="danger" disabled={saving} onClick={handleDelete}>Delete</button>
            </div>
          ) : (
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

          <div className="actions" role="group" aria-label="Board color">
            <span>Color:</span>
            {COLORS.map((color) => (
              <button
                key={color}
                className={`swatch board-${color}`}
                aria-label={color}
                title={color}
                aria-pressed={board.color === color}
                disabled={saving}
                onClick={() => save({ color })}
              />
            ))}
          </div>

          <p>Lists coming soon.</p>
        </>
      )}
    </main>
  );
}
