// The white box for typing a card's title, with small save and cancel icons inside.
// Used for adding a card and for editing one.
export default function CardForm({
  label,
  saveLabel,
  title,
  onChange,
  onSubmit,
  onCancel,
  saving,
  inputRef,
}) {
  return (
    <form
      className="card-form"
      onSubmit={onSubmit}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !saving) onCancel();
      }}
    >
      <input
        ref={inputRef}
        aria-label={label}
        placeholder="Card title"
        autoFocus
        required
        maxLength={200}
        readOnly={saving}
        value={title}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        className="icon-button save-icon"
        aria-label={saveLabel}
        title={saveLabel}
        disabled={saving}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Cancel"
        title="Cancel"
        disabled={saving}
        onClick={onCancel}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </form>
  );
}
