import { useEffect } from 'react';
import './Toast.css';

/** Small status message for save / restore feedback. */
export default function Toast({ toast, onDismiss, onAction }) {
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(onDismiss, toast.action ? 8000 : 4000);
    return () => clearTimeout(id);
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast">
          <span>{toast.message}</span>
          {toast.action && (
            <button type="button" className="toast__action" onClick={onAction}>
              {toast.action}
            </button>
          )}
          <button type="button" className="toast__close" onClick={onDismiss} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
