import { useBundle } from '../state/BundleContext.jsx';
import { getQuantity, productQuantity } from '../state/cart.js';
import { formatMoney } from '../utils/money.js';
import { asset } from '../utils/asset.js';
import QuantityStepper from './QuantityStepper.jsx';
import VariantSelector from './VariantSelector.jsx';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { state, setQuantity, selectVariant } = useBundle();
  const hasVariants = Boolean(product.variants?.length);
  const activeVariantId = hasVariants ? state.activeVariants[product.id] : undefined;
  const activeVariant = product.variants?.find((v) => v.id === activeVariantId);

  // The stepper is bound to the active variant only.
  const quantity = getQuantity(state, product.id, activeVariantId);
  // The card is "selected" when any of its variants is in the system.
  const selected = productQuantity(state, product) > 0;
  const stepperLabel = activeVariant ? `${product.name}, ${activeVariant.label}` : product.name;
  const suffix = product.priceSuffix ?? '';

  return (
    <article className={`card${selected ? ' card--selected' : ''}`} aria-label={product.name}>
      {product.badge && <span className="card__badge">{product.badge}</span>}

      <div className="card__media">
        <img src={asset(product.image)} alt={product.name} loading="lazy" />
      </div>

      <div className="card__body">
        <h3 className="card__title">{product.name}</h3>
        <p className="card__desc">
          {product.description}{' '}
          {product.learnMoreUrl && (
            <a className="card__link" href={product.learnMoreUrl} target="_blank" rel="noreferrer">
              Learn More<span className="visually-hidden"> about {product.name} (opens in a new tab)</span>
            </a>
          )}
        </p>

        {hasVariants && (
          <VariantSelector
            product={product}
            activeId={activeVariantId}
            onSelect={(variantId) => selectVariant(product.id, variantId)}
            quantities={Object.fromEntries(product.variants.map((v) => [v.id, getQuantity(state, product.id, v.id)]))}
          />
        )}

        <div className="card__footer">
          <QuantityStepper
            value={quantity}
            max={product.maxQuantity ?? 99}
            disabled={product.locked}
            label={stepperLabel}
            onChange={(next) => setQuantity(product.id, activeVariantId, next)}
          />
          <div className="card__prices">
            {product.compareAtPrice != null && (
              <s className="card__compare">
                <span className="visually-hidden">Was </span>
                {formatMoney(product.compareAtPrice)}
                {suffix}
              </s>
            )}
            <span className="card__price">
              {product.price === 0 ? 'FREE' : formatMoney(product.price) + suffix}
            </span>
          </div>
        </div>
        {product.locked && <p className="card__note">Required for your sensors, so it's always included.</p>}
      </div>
    </article>
  );
}
