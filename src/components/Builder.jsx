import { useBundle } from '../state/BundleContext.jsx';
import { selectedCount } from '../state/cart.js';
import { Caret, StepIcon } from './Icons.jsx';
import ProductCard from './ProductCard.jsx';
import './Builder.css';

export default function Builder({ onFinish }) {
  const { catalog, products, state, toggleStep, openStep } = useBundle();
  const steps = catalog.steps;

  const goTo = (index) => {
    const next = steps[index];
    if (!next) {
      onFinish?.();
      return;
    }
    openStep(next.id);
    // Bring the newly opened step's header into view (after it renders).
    requestAnimationFrame(() =>
      document.getElementById(`step-${next.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  return (
    <div className="builder">
      {steps.map((step, i) => {
        const open = state.openStepId === step.id;
        const count = selectedCount(state, step, products);
        const next = steps[i + 1];
        const panelId = `step-panel-${step.id}`;
        const cards = step.products.map((id) => products[id]).filter(Boolean);

        return (
          <section key={step.id} id={`step-${step.id}`} className={`step${open ? ' step--open' : ''}`}>
            <p className="step__label">
              Step {i + 1} of {steps.length}
            </p>
            <h2 className="step__heading">
              <button
                type="button"
                className="step__header"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggleStep(step.id)}
              >
                <span className="step__icon">
                  <StepIcon name={step.icon} />
                </span>
                <span className="step__title">{step.title}</span>
                <span className="step__state">
                  {count > 0 && (
                    <span className={`step__count${open ? '' : ' step__count--collapsed'}`}>{count} selected</span>
                  )}
                  <Caret up={open} />
                </span>
              </button>
            </h2>

            <div id={panelId} className="step__panel" hidden={!open}>
              <div className={`step__grid${cards.length % 2 ? ' step__grid--odd' : ''}`}>
                {cards.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <button type="button" className="step__next" onClick={() => goTo(i + 1)}>
                {next ? `Next: ${next.title}` : 'Next: Review your system'}
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
