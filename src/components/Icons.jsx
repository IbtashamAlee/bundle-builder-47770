// Inline SVG icons redrawn from the Figma file (24px step icons, 8px stepper glyphs).

const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export function StepIcon({ name }) {
  const common = { width: 24, height: 24, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' };
  switch (name) {
    case 'camera':
      return (
        <svg {...common} {...stroke} strokeWidth="1.4">
          <rect x="4" y="2.5" width="16" height="15" rx="3" />
          <circle cx="12" cy="9.5" r="4" />
          <circle cx="12" cy="9.5" r="1.4" />
          <path d="M9 17.5v2.5M15 17.5v2.5M6.5 21.5h11" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 2.5 4.5 5.2v6.3c0 4.6 3.1 8.6 7.5 10 4.4-1.4 7.5-5.4 7.5-10V5.2L12 2.5Z" fill="#E7EAEE" />
          <path
            d="M12 2.5 4.5 5.2v6.3c0 4.6 3.1 8.6 7.5 10 4.4-1.4 7.5-5.4 7.5-10V5.2L12 2.5Z"
            {...stroke}
            stroke="#6F7882"
            strokeWidth="1.3"
          />
        </svg>
      );
    case 'sensor':
      return (
        <svg {...common} {...stroke} strokeWidth="1.3">
          <rect x="8.5" y="2" width="7" height="6" rx="1.3" />
          <path d="M10.6 5h.01M13.4 5h.01" strokeWidth="1.8" />
          <path d="M8 11.2a6 6 0 0 0 8 0M5.5 14a9.5 9.5 0 0 0 13 0M3 16.8a13 13 0 0 0 18 0" />
        </svg>
      );
    case 'protection':
      return (
        <svg {...common} {...stroke} strokeWidth="1.2">
          <path d="M9.8 5.6 12 3.4l2.2 2.2" />
          {[8, 12, 16].map((cx) =>
            [9.5, 14, 18.5].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" />),
          )}
        </svg>
      );
    default:
      return null;
  }
}

export function Caret({ up }) {
  return (
    <svg
      width="10"
      height="7"
      viewBox="0 0 10 7"
      aria-hidden="true"
      focusable="false"
      style={{ transform: up ? 'rotate(180deg)' : undefined }}
    >
      <path d="M0.5 0.5h9L5 6.3z" fill="currentColor" />
    </svg>
  );
}

export const PlusIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" focusable="false">
    <path d="M4 0.6v6.8M0.6 4h6.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const MinusIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" focusable="false">
    <path d="M0.6 4h6.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
