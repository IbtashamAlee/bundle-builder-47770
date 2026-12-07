import { useEffect, useRef } from 'react';
import { useBundle } from '../state/BundleContext.jsx';
import { formatMoney } from '../utils/money.js';
import './CheckoutDialog.css';

/** Placeholder checkout: a native modal dialog confirming the order. */
export default function CheckoutDialog({ open, onClose }) {
  const ref = useRef(null);
  const { groups, totals } = useBundle();
  const items = groups.flatMap((g) => g.lines).reduce((n, l) => n + l.quantity, 0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal?.();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="checkout"
      aria-labelledby="checkout-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="checkout__inner">
        <h2 id="checkout-title">Ready to check out</h2>
        <p>
          {items} items · <strong>{formatMoney(totals.total)}</strong> today
          {totals.savings > 0 && <> · you save {formatMoney(totals.savings)}</>}
        </p>
        <p className="checkout__note">This prototype stops here, so no order has been placed.</p>
        <button type="button" className="checkout__close" onClick={onClose} autoFocus>
          Back to my system
        </button>
      </div>
    </dialog>
  );
}
