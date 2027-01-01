import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import List from './List.jsx';

// All of a board's lists, side by side, with "Add a list" underneath.
export default function Lists({ boardId, color, onLogout }) {
  const [lists, setLists] = useState(null); // null until they've loaded
  const [newName, setNewName] = useState(null); // null when the add form is closed
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const inputRef = useRef(null);

  function showError(err) {
    if (err.status === 401) onLogout(); // the session ended, so go back to login
    else setError(err.message);
  }

  useEffect(() => {
    api(`/boards/${boardId}/lists`)
      .then((data) => setLists(data.lists))
      .catch(showError);
  }, [boardId]);

  async function handleAdd(event) {
    event.preventDefault();
    setError('');
    setAdding(true);
    try {
      const data = await api(`/boards/${boardId}/lists`, { method: 'POST', body: { name: newName } });
      setLists((current) => [...current, data.list]);
      // Keep the form open and ready for the next list.
      setNewName('');
      inputRef.current?.focus();
    } catch (err) {
      showError(err);
    } finally {
      setAdding(false);
    }
  }

  // These throw if the server says no, and List.jsx handles it.
  async function renameList(id, name) {
    const data = await api(`/lists/${id}`, { method: 'PATCH', body: { name } });
    // The server only sends back the id and name, so keep the list's cards.
    setLists((current) =>
      current.map((list) => (list.id === id ? { ...list, ...data.list } : list))
    );
  }

  async function deleteList(id) {
    await api(`/lists/${id}`, { method: 'DELETE' });
    setLists((current) => current.filter((list) => list.id !== id));
  }

  return (
    <section aria-label="Lists">
      {error && <p className="error" role="alert">{error}</p>}
      {!lists && !error && <p>Loading lists...</p>}

      {lists && (
        <>
          <ul className="lists">
            {lists.map((list) => (
              <List
                key={list.id}
                list={list}
                color={color}
                onRename={renameList}
                onDelete={deleteList}
                onError={showError}
                clearError={() => setError('')}
              />
            ))}
          </ul>

          <div className="list add-list">
            {newName === null ? (
              <button className="list-add" onClick={() => setNewName('')}>+ Add a list</button>
            ) : (
              <form
                className="inline-form"
                onSubmit={handleAdd}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && !adding) setNewName(null);
                }}
              >
                <input
                  ref={inputRef}
                  aria-label="New list name"
                  placeholder="List name"
                  autoFocus
                  required
                  maxLength={100}
                  readOnly={adding}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <button disabled={adding}>Add list</button>
                <button type="button" disabled={adding} onClick={() => setNewName(null)}>Cancel</button>
              </form>
            )}
          </div>
        </>
      )}
    </section>
  );
}
