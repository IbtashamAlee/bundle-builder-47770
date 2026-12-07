// "Save my system for later": client-side persistence in localStorage.
// Only the shopper's choices are stored, never prices, so a saved system
// always shows current catalog pricing when it is restored.

export const STORAGE_KEY = 'bundle-builder:saved-system';
const VERSION = 1;

function storage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // e.g. blocked by privacy settings
  }
}

export function saveSystem(state) {
  const store = storage();
  if (!store) return false;
  const payload = {
    version: VERSION,
    savedAt: new Date().toISOString(),
    quantities: state.quantities,
    activeVariants: state.activeVariants,
    openStepId: state.openStepId,
  };
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false; // quota exceeded / private mode
  }
}

export function loadSystem() {
  const store = storage();
  if (!store) return null;
  try {
    const parsed = JSON.parse(store.getItem(STORAGE_KEY));
    if (!parsed || parsed.version !== VERSION || typeof parsed.quantities !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSystem() {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
