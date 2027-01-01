import { useRef, useState } from 'react';
import { api } from '../api.js';
import Card from './Card.jsx';
import CardForm from './CardForm.jsx';

// All of a list's cards, with "Add a card" underneath.
export default function Cards({ listId, initialCards, onError, clearError }) {
  const [cards, setCards] = useState(initialCards);
  const [newTitle, setNewTitle] = useState(null); // null when the add form is closed
  const [adding, setAdding] = useState(false);
  const inputRef = useRef(null);

  async function handleAdd(event) {
    event.preventDefault();
    clearError();
    setAdding(true);
    try {
      const data = await api(`/lists/${listId}/cards`, { method: 'POST', body: { title: newTitle } });
      setCards((current) => [...current, data.card]);
      // Keep the form open and ready for the next card.
      setNewTitle('');
      inputRef.current?.focus();
    } catch (err) {
      onError(err);
    } finally {
      setAdding(false);
    }
  }

  // These throw if the server says no, and Card.jsx handles it.
  async function editCard(id, title) {
    const data = await api(`/cards/${id}`, { method: 'PATCH', body: { title } });
    setCards((current) => current.map((card) => (card.id === id ? data.card : card)));
  }

  async function deleteCard(id) {
    await api(`/cards/${id}`, { method: 'DELETE' });
    setCards((current) => current.filter((card) => card.id !== id));
  }

  return (
    <>
      <ul className="task-cards">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            onEdit={editCard}
            onDelete={deleteCard}
            onError={onError}
            clearError={clearError}
          />
        ))}
      </ul>

      {newTitle === null ? (
        <button
          className="card-add"
          aria-label="Add a card"
          title="Add a card"
          onClick={() => setNewTitle('')}
        >
          +
        </button>
      ) : (
        <CardForm
          label="New card title"
          saveLabel="Add card"
          title={newTitle}
          onChange={setNewTitle}
          onSubmit={handleAdd}
          onCancel={() => setNewTitle(null)}
          saving={adding}
          inputRef={inputRef}
        />
      )}
    </>
  );
}
