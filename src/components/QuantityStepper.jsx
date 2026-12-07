import { MinusIcon, PlusIcon } from './Icons.jsx';
import './QuantityStepper.css';

/**
 * Controlled − n + stepper. `variant` switches between the card style and the
 * review-panel style from the design.
 */
export default function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  disabled = false,
  label,
  variant = 'card',
}) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;

  return (
    <div
      className={`stepper stepper--${variant}${disabled ? ' stepper--locked' : ''}`}
      role="group"
      aria-label={`Quantity for ${label}`}
    >
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        aria-label={`Decrease quantity of ${label}`}
      >
        <MinusIcon />
      </button>
      <output className="stepper__value" aria-live="polite" aria-label={`${label} quantity`}>
        {value}
      </output>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        aria-label={`Increase quantity of ${label}`}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
