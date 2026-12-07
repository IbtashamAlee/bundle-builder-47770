# Bundle Builder: frontend take-home

A React prototype of the multi-step security-system bundle builder from the Figma file (desktop **Frame 1735**, with the tablet **Frame 1736** and iPhone frame as references for the responsive layouts).

![Desktop](docs/desktop.png)

| Tablet | Phone |
| --- | --- |
| ![Tablet](docs/tablet.png) | ![Phone](docs/mobile.png) |

## Run it

Requires **Node.js 20.19+** (needed by Vite 7).

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm test           # unit tests for the state logic (node:test, no extra deps)
npm run build      # production build to dist/
npm run preview    # serve the production build
```

## What's implemented

- **4-step accordion.** Step 1 is open on load. Clicking a header toggles it, and **Next: …** opens the following step and scrolls to it. The last step's button scrolls to the review panel.
- **"N selected"** counts the distinct products with quantity > 0 in a step. Variants of one product count as one.
- **Product cards** come from data: optional badge, image, title, description, Learn More, colour chips, stepper, and compare-at + active price. A card with any quantity gets the selected (purple) border.
- **Variant selector.** Each variant has its own quantity, and the card's stepper is bound to the active variant. With 2 × White added, switching to Black shows **0**, and White (×2) stays in the review panel. Every variant above zero is its own review line, labelled with its colour only when the same product has more than one line. Products without variants (the doorbell) have no chips.
- **Steppers stay in sync.** Cards and review lines read and write the same state, so changing either updates the other, the counts and the totals.
- **Live review panel.** Lines are grouped as Cameras → Sensors → Accessories → Plan, followed by shipping, the guarantee badge, financing ("as low as $x/mo"), the total with the struck pre-discount price, the savings message, Checkout (opens a placeholder confirmation dialog) and **Save my system for later**.
- **Persistence.** "Save my system for later" writes the configuration to `localStorage`. On reload or a return visit it's restored exactly: quantities per variant, the active colour on each card, and which step is open. A toast confirms the restore and offers **Start over**.
- **Seeded state** loads looking like the design: $187.89 total, $238.81 struck, $50.92 saved, $19.19/mo. The unit tests check these numbers.
- **Responsive:**
  - ≥1100px: two columns, as in the design.
  - 640–1099px: the tablet layout, with vertical cards in one row and the review panel below in two columns (with the guarantee copy from Frame 1736).
  - <640px: the phone layout, with the "Let's get started!" heading, horizontal cards in one column, a full-bleed review panel, and "N selected" on every step header, as in the iPhone frame.
  - No horizontal overflow down to 320px.
- **Accessibility:**
  - Real `<button>`s throughout, and the accordion uses `aria-expanded`/`aria-controls`.
  - Colour chips are a radio group with arrow-key navigation.
  - Steppers have descriptive labels, such as "Increase quantity of Wyze Cam v4, White".
  - Totals and save messages are announced through live regions.
  - Focus outlines are visible, struck prices read as "Was $x", and reduced-motion preferences are respected.

## Project structure

```
src/
  data/catalog.json        ← the JSON source: steps, products, variants, pricing, seed state
  state/cart.js            ← pure reducer + selectors (quantities, summary lines, totals)
  state/storage.js         ← localStorage save / load (versioned)
  state/BundleContext.jsx  ← React context wiring the reducer to the UI
  components/              ← Builder (accordion), ProductCard, VariantSelector,
                             QuantityStepper, ReviewPanel, CheckoutDialog, Toast
  styles/global.css        ← design tokens + page layout / breakpoints
public/images/             ← product images exported from the Figma file
tests/cart.test.js         ← unit tests (includes the variant example from the brief)
```

### Data model

State is just the shopper's choices:

```js
{
  quantities:     { "wyze-cam-v4:white": 1, "wyze-cam-pan-v3:white": 2, "wyze-sense-hub": 1, … },
  activeVariants: { "wyze-cam-v4": "white", … },
  openStepId:     "cameras"
}
```

Quantities are keyed by `productId:variantId`, or by `productId` for products without variants. Everything else is derived from the catalog plus these quantities: card states, counts, review lines and totals. That keeps the card and review steppers in sync automatically, because there is only one source of truth. All business logic lives in `state/cart.js`, which has no React and is unit-tested directly.

## Decisions and tradeoffs

- **Fonts.** The design uses **Gilroy** and, for the Checkout label, **TT Norms Pro**. Both are commercial fonts, so the app falls back to **Figtree** from Google Fonts, the closest free match. If you have licensed Gilroy files, add them with `@font-face`. `Gilroy` is already first in the font stack.
- **Wyze Cam Pan v3 pricing.** The design isn't consistent here. The card shows $39.98 / $34.98, but the review panel shows 2 × $28.99 / $23.99 ($57.98 / $47.98), and only the review numbers add up to the design's $187.89 total. I used the review panel's prices as the source of truth, so the card shows $28.99 / $23.99. The "Save 12%" badge is kept as designed, because badges are labels in the data rather than computed values.
- **Card minus button.** In the design the minus is greyed out at quantity 1 on Wyze Cam v4. I disable it only at **0**, so a shopper can remove a camera from the card as well as from the review panel.
- **Steps 2–4** are only shown collapsed in the design. When expanded, they render their products (plan, sensors, microSD) as the same data-driven cards:
  - The **Sense Hub** is locked at 1, since it's "Required", with disabled steppers as in the design.
  - **Cam Unlimited** is capped at 1 and has no stepper in the review panel, as in the design.
  - The short descriptions for these products are my own copy, because the design doesn't include any.
- **Totals:**
  - total = Σ (price × qty) + shipping
  - pre-discount = Σ (compare-at, or price if none, × qty)
  - savings = pre-discount − total

  This matches the design exactly: $238.81 − $187.89 = $50.92.
- **Financing** is a 12-month amortised payment. The APR in `catalog.json` is set so the seeded total gives the design's $19.19/mo, and it recalculates as the total changes.
- **Save is explicit**, as the brief describes: changes aren't auto-saved. Only choices are stored, never prices, so a restored system always shows current catalog prices. Saved data has a version number and is cleaned against the catalog on load, so removed products or variants and malformed data can't break the page.
- **Chip styling.** The brief says not to worry about this, so it's kept light. The active chip gets a dark outline, and it turns teal (as in the design) when that colour is in the system.
- **No UI library.** It's plain React with one CSS file per component, to keep the bundle small and make it easy to match the design pixel by pixel.

## Not done / next steps

- **Backend bonus:** the JSON is imported locally. It's isolated in `src/data/catalog.json` and `BundleContext.jsx`, so switching to `fetch('/api/catalog')` would only need a loading state there.
- **Browser tests:** I tested the interactions in headless Chromium with Playwright while building (variant switching, sync, accordion, save → reload → restore, Start over, checkout, 320px overflow). That script isn't in the repo, to keep install light. The unit tests cover the same logic.
- **Real checkout and Learn More pages:** Checkout opens a placeholder dialog. Learn More links go to the public Wyze product pages.
