import React, { useEffect, useRef } from 'react';
import './ConfirmDialog.css';

function ConfirmDialog({ confirmation, onClose }) {
  const cancelButton = useRef(null);
  const confirmButton = useRef(null);
  const previousFocus = useRef(null);

  useEffect(() => {
    if (confirmation) {
      previousFocus.current = document.activeElement;
      cancelButton.current?.focus();
      return;
    }

    previousFocus.current?.focus?.();
    previousFocus.current = null;
  }, [confirmation]);

  if (!confirmation) return null;

  const handleConfirm = () => {
    const action = confirmation.onConfirm;
    onClose();
    action();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onClose();
      return;
    }

    if (event.key === 'Tab' && event.shiftKey && document.activeElement === cancelButton.current) {
      event.preventDefault();
      confirmButton.current?.focus();
    } else if (event.key === 'Tab' && !event.shiftKey && document.activeElement === confirmButton.current) {
      event.preventDefault();
      cancelButton.current?.focus();
    }
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <p className="dialog-eyebrow">PLEASE CONFIRM</p>
        <h2 id="confirm-title">{confirmation.title}</h2>
        <p id="confirm-message">{confirmation.message}</p>
        <div className="dialog-actions">
          <button ref={cancelButton} type="button" className="dialog-cancel" onClick={onClose}>
            Cancel
          </button>
          <button ref={confirmButton} type="button" className="dialog-confirm" onClick={handleConfirm}>
            {confirmation.confirmLabel || 'Confirm'}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ConfirmDialog;
