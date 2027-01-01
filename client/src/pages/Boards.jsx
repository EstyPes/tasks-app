import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { COLORS } from '../colors.js';
import DotMenu from '../components/DotMenu.jsx';

// Home page: shows all of the user's boards, with a form to add one and a dot to change each color.
export default function Boards({ user, onLogout }) {
  const [boards, setBoards] = useState(null); // null until they've loaded
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingColor, setSavingColor] = useState(false);

  function showError(err) {
    if (err.status === 401) onLogout(); // the session ended, so go back to login
    else setError(err.message);
  }

  useEffect(() => {
    api('/boards')
      .then((data) => setBoards(data.boards))
      .catch(showError);
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api('/boards', { method: 'POST', body: { name } });
      setBoards((current) => [...current, data.board]);
      setName('');
    } catch (err) {
      showError(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function changeColor(id, color) {
    setError('');
    setSavingColor(true);
    try {
      const data = await api(`/boards/${id}`, { method: 'PATCH', body: { color } });
      setBoards((current) => current.map((board) => (board.id === id ? data.board : board)));
    } catch (err) {
      showError(err);
    } finally {
      setSavingColor(false);
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await api('/logout', { method: 'POST' });
      onLogout();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Your boards</h1>
        <span>{user.email}</span>
        <button onClick={handleLogout}>Log out</button>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {!boards && !error && <p>Loading...</p>}

      {boards && (
        <>
          <form className="inline-form" onSubmit={handleCreate}>
            <input
              aria-label="New board name"
              placeholder="New board name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button disabled={submitting}>Create board</button>
          </form>

          {boards.length === 0 && <p>You don't have any boards yet. Create your first one above.</p>}
          <ul className="board-grid">
            {boards.map((board) => (
              <li key={board.id}>
                <Link className={`board-tile board-${board.color}`} to={`/boards/${board.id}`}>
                  {board.name}
                </Link>
                <DotMenu label={`Change color of ${board.name}`}>
                  {(close) => (
                    <div className="swatches" role="group" aria-label="Board color">
                      {COLORS.map((color) => (
                        <button
                          key={color}
                          className={`swatch board-${color}`}
                          aria-label={color}
                          title={color}
                          aria-pressed={board.color === color}
                          disabled={savingColor}
                          onClick={() => {
                            close();
                            changeColor(board.id, color);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </DotMenu>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
