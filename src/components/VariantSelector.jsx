import { useRef } from 'react';
import { asset } from '../utils/asset.js';
import './VariantSelector.css';

/**
 * Colour chips. Behaves as a radio group: arrow keys move the selection,
 * and only the active chip is in the tab order.
 */
export default function VariantSelector({ product, activeId, onSelect, quantities = {} }) {
  const refs = useRef([]);
  const index = Math.max(0, product.variants.findIndex((v) => v.id === activeId));

  const onKeyDown = (event) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!dir) return;
    event.preventDefault();
    const next = (index + dir + product.variants.length) % product.variants.length;
    onSelect(product.variants[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="chips" role="radiogroup" aria-label={`${product.name} colour`} onKeyDown={onKeyDown}>
      {product.variants.map((variant, i) => {
        const active = variant.id === activeId;
        return (
          <button
            key={variant.id}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            className={`chip${active ? ' chip--active' : ''}${active && quantities[variant.id] > 0 ? ' chip--in-system' : ''}`}
            onClick={() => onSelect(variant.id)}
          >
            <img className="chip__thumb" src={asset(variant.thumbnail)} alt="" width="20" height="20" />
            <span className="chip__label">{variant.label}</span>
          </button>
        );
      })}
    </div>
  );
}
