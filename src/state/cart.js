// Pure state logic for the bundle builder. No React in here, so it can be
// unit-tested with `node --test` and reused by any view layer.

/** Key for one quantity bucket: a product, or one variant of a product. */
export const lineKey = (productId, variantId) =>
  variantId ? `${productId}:${variantId}` : productId;

export const indexProducts = (catalog) =>
  Object.fromEntries(catalog.products.map((p) => [p.id, p]));

/** Clamp a requested quantity to what the product allows. */
export function clampQuantity(product, qty) {
  if (!product) return 0;
  if (product.locked) return product.lockedQuantity ?? 1;
  const max = product.maxQuantity ?? 99;
  return Math.max(0, Math.min(max, Math.floor(Number(qty) || 0)));
}

export function createInitialState(catalog) {
  const products = indexProducts(catalog);
  const activeVariants = {};
  for (const p of catalog.products) {
    if (p.variants?.length) activeVariants[p.id] = p.variants[0].id;
  }
  return sanitizeState(
    {
      quantities: { ...catalog.initialState.quantities },
      activeVariants,
      openStepId: catalog.initialState.openStepId ?? catalog.steps[0]?.id ?? null,
    },
    catalog,
    products,
  );
}

/**
 * Drop anything that no longer matches the catalog (removed products or
 * variants, bad numbers) so a stale saved system can never break the UI.
 */
export function sanitizeState(raw, catalog, products = indexProducts(catalog)) {
  const quantities = {};
  for (const [key, qty] of Object.entries(raw?.quantities ?? {})) {
    const [productId, variantId] = key.split(':');
    const product = products[productId];
    if (!product) continue;
    const hasVariants = Boolean(product.variants?.length);
    if (hasVariants !== Boolean(variantId)) continue;
    if (variantId && !product.variants.some((v) => v.id === variantId)) continue;
    const clean = clampQuantity(product, qty);
    if (clean > 0) quantities[key] = clean;
  }
  // Locked products (e.g. the required hub) are always present.
  for (const p of catalog.products) {
    if (p.locked) quantities[lineKey(p.id)] = clampQuantity(p, 1);
  }

  const activeVariants = {};
  for (const p of catalog.products) {
    if (!p.variants?.length) continue;
    const wanted = raw?.activeVariants?.[p.id];
    activeVariants[p.id] = p.variants.some((v) => v.id === wanted) ? wanted : p.variants[0].id;
  }

  const stepIds = catalog.steps.map((s) => s.id);
  const openStepId = stepIds.includes(raw?.openStepId) ? raw.openStepId : null;

  return { quantities, activeVariants, openStepId };
}

export function cartReducer(state, action, catalog, products = indexProducts(catalog)) {
  switch (action.type) {
    case 'setQuantity': {
      const product = products[action.productId];
      if (!product || product.locked) return state;
      const key = lineKey(action.productId, action.variantId);
      const qty = clampQuantity(product, action.quantity);
      if ((state.quantities[key] ?? 0) === qty) return state;
      const quantities = { ...state.quantities };
      if (qty > 0) quantities[key] = qty;
      else delete quantities[key];
      return { ...state, quantities };
    }
    case 'selectVariant': {
      const product = products[action.productId];
      if (!product?.variants?.some((v) => v.id === action.variantId)) return state;
      return { ...state, activeVariants: { ...state.activeVariants, [action.productId]: action.variantId } };
    }
    case 'toggleStep':
      return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
    case 'openStep':
      return { ...state, openStepId: action.stepId };
    case 'replace':
      return sanitizeState(action.state, catalog, products);
    default:
      return state;
  }
}

export const getQuantity = (state, productId, variantId) =>
  state.quantities[lineKey(productId, variantId)] ?? 0;

/** Total units of a product across all of its variants. */
export function productQuantity(state, product) {
  if (!product.variants?.length) return getQuantity(state, product.id);
  return product.variants.reduce((sum, v) => sum + getQuantity(state, product.id, v.id), 0);
}

/** "N selected": distinct products in a step with at least one unit. */
export function selectedCount(state, step, products) {
  return step.products.filter((id) => products[id] && productQuantity(state, products[id]) > 0).length;
}

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Review-panel lines, grouped by category in catalog order. Each variant with
 * a quantity above zero is its own line.
 */
export function summaryGroups(state, catalog, products = indexProducts(catalog)) {
  const groups = catalog.categories.map((c) => ({ ...c, lines: [] }));
  const byId = Object.fromEntries(groups.map((g) => [g.id, g]));
  const order = catalog.steps.flatMap((s) => s.products);
  const remaining = catalog.products.map((p) => p.id).filter((id) => !order.includes(id));

  for (const productId of [...order, ...remaining]) {
    const product = products[productId];
    const group = product && byId[product.category];
    if (!group) continue;
    const buckets = product.variants?.length ? product.variants : [null];
    const activeLines = buckets.filter((v) => getQuantity(state, product.id, v?.id) > 0);
    for (const variant of activeLines) {
      const quantity = getQuantity(state, product.id, variant?.id);
      group.lines.push({
        key: lineKey(product.id, variant?.id),
        product,
        variant,
        quantity,
        // Show the colour only when it is needed to tell lines apart.
        showVariantLabel: Boolean(variant) && activeLines.length > 1,
        total: round2(product.price * quantity),
        compareAtTotal: product.compareAtPrice != null ? round2(product.compareAtPrice * quantity) : null,
      });
    }
  }
  return groups.filter((g) => g.lines.length > 0);
}

export function monthlyPayment(amount, { months, apr }) {
  if (!months || amount <= 0) return 0;
  if (!apr) return round2(amount / months);
  const r = apr / 12;
  return round2((amount * r) / (1 - (1 + r) ** -months));
}

export function totals(state, catalog, products = indexProducts(catalog)) {
  let total = 0;
  let compareAt = 0;
  for (const group of summaryGroups(state, catalog, products)) {
    for (const line of group.lines) {
      total += line.total;
      compareAt += line.compareAtTotal ?? line.total;
    }
  }
  total = round2(total + (catalog.shipping?.price ?? 0));
  compareAt = round2(compareAt + (catalog.shipping?.price ?? 0));
  return {
    total,
    compareAt,
    savings: round2(compareAt - total),
    monthly: monthlyPayment(total, catalog.financing ?? {}),
  };
}
