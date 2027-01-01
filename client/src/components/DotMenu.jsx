import { useEffect, useRef, useState } from 'react';

// A small dot that opens a menu. "children" is a function that gets a close()
// function and returns what goes inside the menu.
export default function DotMenu({ label, children }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);

  // While the menu is open, close it on Escape or a click somewhere else.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (!wrapperRef.current.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current.focus();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="dot-menu" ref={wrapperRef}>
      <button
        ref={buttonRef}
        className="dot-button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      {open && <div className="dot-menu-items">{children(() => setOpen(false))}</div>}
    </div>
  );
}
