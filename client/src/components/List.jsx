import { useState } from 'react';

// One list. Click its name to rename it.
export default function List({ list, onRename, onDelete, onError, clearError }) {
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
          <h2>
            <button
              className="list-name"
              title="Click to rename"
              disabled={saving}
              onClick={() => setNewName(list.name)}
            >
              {list.name}
            </button>
          </h2>
          <button
            className="danger"
            aria-label={`Delete list ${list.name}`}
            disabled={saving}
            onClick={handleDelete}
          >
            Delete
          </button>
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
    </li>
  );
}
