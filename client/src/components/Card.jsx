import { useState } from 'react';
import CardForm from './CardForm.jsx';

// One card. Click its title to edit it.
export default function Card({ card, onEdit, onDelete, onError, clearError }) {
  const [newTitle, setNewTitle] = useState(null); // null when not editing
  const [saving, setSaving] = useState(false);

  async function handleEdit(event) {
    event.preventDefault();
    clearError();
    setSaving(true);
    try {
      await onEdit(card.id, newTitle);
      setNewTitle(null);
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${card.title}"? This can't be undone.`)) return;
    clearError();
    setSaving(true);
    try {
      await onDelete(card.id);
    } catch (err) {
      onError(err);
      setSaving(false);
    }
  }

  return (
    <li className={newTitle === null ? 'task-card' : undefined}>
      {newTitle === null ? (
        <>
          <button
            className="task-card-title"
            title="Click to edit"
            disabled={saving}
            onClick={() => setNewTitle(card.title)}
          >
            {card.title}
          </button>
          <button
            className="icon-button trash-button"
            aria-label={`Delete card ${card.title}`}
            title="Delete card"
            disabled={saving}
            onClick={handleDelete}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
          </button>
        </>
      ) : (
        <CardForm
          label="Card title"
          saveLabel="Save"
          title={newTitle}
          onChange={setNewTitle}
          onSubmit={handleEdit}
          onCancel={() => setNewTitle(null)}
          saving={saving}
        />
      )}
    </li>
  );
}
