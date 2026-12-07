import { forwardRef } from 'react';
import { useBundle } from '../state/BundleContext.jsx';
import { formatMoney } from '../utils/money.js';
import { asset } from '../utils/asset.js';
import QuantityStepper from './QuantityStepper.jsx';
import './ReviewPanel.css';

function Price({ amount, compareAt, suffix = '' }) {
  return (
    <div className="line__prices">
      {compareAt != null && compareAt !== amount && (
        <s className="line__compare">
          <span className="visually-hidden">Was </span>
          {formatMoney(compareAt)}
          {suffix}
        </s>
      )}
      <span className="line__price">{amount === 0 ? 'FREE' : formatMoney(amount) + suffix}</span>
    </div>
  );
}

function PlanName({ product }) {
  const accent = product.nameAccent;
  if (!accent || !product.name.endsWith(accent)) return product.name;
  return (
    <>
      {product.name.slice(0, -accent.length)}
      <span className="line__accent">{accent}</span>
    </>
  );
}

function SummaryLine({ line, onChange }) {
  const { product, variant, quantity } = line;
  const suffix = product.priceSuffix ?? '';
  const label = variant ? `${product.name}, ${variant.label}` : product.name;

  if (product.category === 'plan') {
    return (
      <li className="line line--plan">
        <img className="line__logo" src={asset(product.image)} alt="" width="19" height="23" />
        <span className="line__plan-name">
          <PlanName product={product} />
        </span>
        <Price amount={line.total} compareAt={line.compareAtTotal} suffix={suffix} />
      </li>
    );
  }

  return (
    <li className="line">
      <span className="line__thumb">
        <img src={asset(variant?.thumbnail && line.showVariantLabel ? variant.thumbnail : product.image)} alt="" />
      </span>
      <span className="line__name">
        {product.name}
        {line.showVariantLabel && <span className="line__variant">{variant.label}</span>}
      </span>
      {!product.hideSummaryStepper && (
        <QuantityStepper
          variant="summary"
          value={quantity}
          max={product.maxQuantity ?? 99}
          disabled={product.locked}
          label={label}
          onChange={(next) => onChange(product.id, variant?.id, next)}
        />
      )}
      <Price amount={line.total} compareAt={line.compareAtTotal} suffix={suffix} />
    </li>
  );
}

const ReviewPanel = forwardRef(function ReviewPanel({ onCheckout, onSave }, ref) {
  const { catalog, groups, totals, setQuantity } = useBundle();
  const { shipping, guarantee } = catalog;

  return (
    <aside className="review" aria-labelledby="review-title" ref={ref} tabIndex={-1}>
      <p className="review__eyebrow">Review</p>
      <h2 id="review-title" className="review__title">
        Your security system
      </h2>
      <p className="review__intro">Review your personalized protection system designed to keep what matters most safe.</p>

      <div className="review__body">
        <div className="review__lines">
          {groups.length === 0 && <p className="review__empty">Your system is empty. Add a camera to get started.</p>}
          {groups.map((group) => (
            <section key={group.id} className="review__group" aria-label={group.label}>
              <h3 className="review__category">{group.label}</h3>
              <ul className="review__list">
                {group.lines.map((line) => (
                  <SummaryLine key={line.key} line={line} onChange={setQuantity} />
                ))}
              </ul>
            </section>
          ))}

          <div className="review__group">
            <ul className="review__list">
              <li className="line">
                <span className="line__thumb line__thumb--icon">
                  <img src={asset(shipping.icon)} alt="" />
                </span>
                <span className="line__name">{shipping.label}</span>
                <Price amount={shipping.price} compareAt={shipping.compareAtPrice} />
              </li>
            </ul>
          </div>
        </div>

        <div className="review__summary">
          <div className="review__totals">
            <img className="review__badge" src={asset(guarantee.image)} alt={guarantee.alt} width="78" height="79" />
            <div className="review__guarantee">
              <p className="review__guarantee-title">{guarantee.title}</p>
              <p className="review__guarantee-body">{guarantee.body}</p>
            </div>
            <div className="review__amounts">
              {totals.monthly > 0 && <span className="review__financing">as low as {formatMoney(totals.monthly)}/mo</span>}
              <p className="review__total" aria-live="polite">
                {totals.compareAt > totals.total && (
                  <s className="review__total-compare">
                    <span className="visually-hidden">Was </span>
                    {formatMoney(totals.compareAt)}
                  </s>
                )}
                <span className="visually-hidden">Total </span>
                <span className="review__total-amount">{formatMoney(totals.total)}</span>
              </p>
            </div>
          </div>

          {totals.savings > 0 && (
            <p className="review__savings">Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!</p>
          )}

          <button type="button" className="review__checkout" onClick={onCheckout} disabled={groups.length === 0}>
            Checkout
          </button>
          <button type="button" className="review__save" onClick={onSave}>
            Save my system for later
          </button>
        </div>
      </div>
    </aside>
  );
});

export default ReviewPanel;
