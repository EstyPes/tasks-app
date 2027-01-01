import { useState } from 'react';
import Cards from './Cards.jsx';
import DotMenu from './DotMenu.jsx';

// One list and its cards. Its title uses the board's color.
// Click its name, or use the dot menu, to rename it.
export default function List({ list, color, onRename, onDelete, onError, clearError }) {
  const [newName, setNewName] = useState(null); // null when not renaming
  const [saving, setSaving] = useState(false);

  async function handleRename(event) {
    event.preventDefault();
    clearError();
    setSaving(true);
    try {
      await onRename(list.id, newName);
      setNewName(null);
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${list.name}"? This can't be undone.`)) return;
    clearError();
    setSaving(true);
    try {
      await onDelete(list.id);
    } catch (err) {
      onError(err);
      setSaving(false);
    }
  }

  return (
    <li className="list">
      {newName === null ? (
        <div className="list-header">
          <h2 className={`title-${color}`}>
            <button
              className="list-name"
              title="Click to rename"
              disabled={saving}
              onClick={() => setNewName(list.name)}
            >
              {list.name}
            </button>
          </h2>
          <DotMenu label={`Options for list ${list.name}`}>
            {(close) => (
              <>
                <button
                  disabled={saving}
                  onClick={() => {
                    close();
                    setNewName(list.name);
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
        </div>
      ) : (
        <form
          className="inline-form"
          onSubmit={handleRename}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !saving) setNewName(null);
          }}
        >
          <input
            aria-label="List name"
            autoFocus
            required
            maxLength={100}
            readOnly={saving}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button disabled={saving}>Save</button>
          <button type="button" disabled={saving} onClick={() => setNewName(null)}>Cancel</button>
        </form>
      )}

      <Cards
        listId={list.id}
        initialCards={list.cards}
        onError={onError}
        clearError={clearError}
      />
    </li>
  );
}
