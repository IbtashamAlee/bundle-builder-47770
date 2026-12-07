import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import catalog from '../data/catalog.json';
import {
  cartReducer,
  createInitialState,
  indexProducts,
  sanitizeState,
  summaryGroups,
  totals,
} from './cart.js';
import { clearSystem, loadSystem, saveSystem } from './storage.js';

const BundleContext = createContext(null);
const products = indexProducts(catalog);

function init() {
  const saved = loadSystem();
  if (saved) return { ...sanitizeState(saved, catalog, products), restored: true };
  return { ...createInitialState(catalog), restored: false };
}

function reducer(state, action) {
  if (action.type === 'reset') return { ...createInitialState(catalog), restored: false };
  const next = cartReducer(state, action, catalog, products);
  return next === state ? state : { ...next, restored: state.restored };
}

export function BundleProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  const setQuantity = useCallback(
    (productId, variantId, quantity) => dispatch({ type: 'setQuantity', productId, variantId, quantity }),
    [],
  );
  const selectVariant = useCallback(
    (productId, variantId) => dispatch({ type: 'selectVariant', productId, variantId }),
    [],
  );
  const toggleStep = useCallback((stepId) => dispatch({ type: 'toggleStep', stepId }), []);
  const openStep = useCallback((stepId) => dispatch({ type: 'openStep', stepId }), []);
  const save = useCallback(() => saveSystem(state), [state]);
  const reset = useCallback(() => {
    clearSystem();
    dispatch({ type: 'reset' });
  }, []);

  const value = useMemo(
    () => ({
      catalog,
      products,
      state,
      groups: summaryGroups(state, catalog, products),
      totals: totals(state, catalog, products),
      setQuantity,
      selectVariant,
      toggleStep,
      openStep,
      save,
      reset,
    }),
    [state, setQuantity, selectVariant, toggleStep, openStep, save, reset],
  );

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}

export function useBundle() {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error('useBundle must be used inside <BundleProvider>');
  return ctx;
}
