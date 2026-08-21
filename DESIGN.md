---
name: Cashy POS
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#464555'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#7b3300'
  on-tertiary: '#ffffff'
  tertiary-container: '#a04500'
  on-tertiary-container: '#ffd2bd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdbca'
  tertiary-fixed-dim: '#ffb690'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#783200'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 20px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style
The design system focuses on high-speed operational efficiency and clarity for the F&B industry. It employs a **Modern Minimalism** aesthetic characterized by a "Flat-Plus" approach—relying on subtle borders and tonal shifts rather than heavy shadows to define hierarchy.

The UI is designed to be "invisible" so that the focus remains on inventory, table status, and transaction speed. It evokes a sense of reliability and cleanliness, mirroring the standards of a high-end kitchen. The visual language uses generous whitespace to prevent cognitive overload during peak service hours, ensuring that staff can navigate the interface with zero friction.

## Colors
The palette is rooted in professional neutrality with high-contrast functional accents.

- **Foundations:** The `#F4F6F8` background provides a soft, non-glare canvas for long shifts. Pure white (`#FFFFFF`) is reserved for interactive surfaces and cards to create clear separation.
- **Brand & Action:** The primary Indigo (`#4F46E5`) signifies the "main path" actions—Checkouts, Payments, and Confirmations.
- **Semantic Feedback:** Success (Green), Warning (Orange), and Destructive (Red) states use highly saturated text/icons paired with a 10% opacity background of the same hue for "light-fill" status chips.
- **Typography:** Headlines utilize a deep slate (`#1F2937`) for maximum legibility, while secondary metadata uses a softer gray (`#6B7280`).

## Typography
The system uses a dual-font strategy to balance character and utility.

- **Plus Jakarta Sans** is used for headlines and price displays. Its slightly wider apertures and modern geometric shapes provide an approachable yet premium feel.
- **Inter** is the workhorse for all body copy, lists, and data entry. It is chosen for its exceptional legibility and neutral tone, ensuring that complex orders are readable at a glance.
- **Scale:** Large display sizes are used for the "Total Amount" and "Order Number" to ensure they are visible from a distance (e.g., across a counter).

## Layout & Spacing
The layout follows a **Fluid Grid** model with a specific focus on "Touch Targets."

- **Grid:** A 12-column grid for desktop/tablet landscape. On POS terminals, the layout typically splits into a 2/3 (Menu/Categories) and 1/3 (Current Receipt) ratio.
- **Rhythm:** An 8px base unit is used for most spacing, but a 4px "half-step" is permitted for tight-knit components like icon-and-text pairs.
- **Touch Targets:** No interactive element (button, checkbox, list item) should have a height smaller than 48px to ensure ease of use for staff in fast-moving environments.
- **Safe Zones:** Generous margins (24px+) around the screen edges prevent accidental touches near the physical bezel of the tablet.

## Elevation & Depth
This design system utilizes **Tonal Layers** and **Ghost Borders** instead of shadows to maintain a clean, flat appearance.

- **Level 0 (Background):** `#F4F6F8` – The primary canvas.
- **Level 1 (Surface):** `#FFFFFF` – Cards, Modals, and the Sidebar. These are defined by a 1px solid border of `#E5E7EB`.
- **Level 2 (Active):** When an item is selected (e.g., a selected table or food item), it receives a 2px inner border of the Primary Blue or a subtle background tint (`#EEF2FF`).
- **Depth:** Shadows are strictly reserved for temporary overlays like Modals or Dropdowns to provide a subtle "lift" from the page (use a very soft, 10% opacity neutral blur).

## Shapes
The shape language is "Rounded" to communicate friendliness and to soften the high-density information of a POS.

- **Standard Elements:** Buttons, Input fields, and Cards use a **12px (0.75rem)** radius.
- **Large Elements:** Featured promotions or large "Pay Now" containers use a **16px (1rem)** radius.
- **Chips:** Status indicators (e.g., "Paid", "Pending") use a fully pill-shaped radius for distinct visual categorization away from square-like buttons.

## Components
- **Buttons:** 
  - *Primary:* Solid `#4F46E5` with white text. 
  - *Secondary:* White background with 1px `#E5E7EB` border and `#1F2937` text.
  - *Action:* High-height (56px) for main checkout actions.
- **Cards (Menu Items):** White surface, 1px border. Price is positioned in the bottom right in bold Plus Jakarta Sans. Images (if used) occupy the top half with a `top-radius` matching the card.
- **Input Fields:** 1px `#E5E7EB` border. Focus state changes border to 2px `#4F46E5`. Labels are always visible above the field in `label-md` style.
- **Lists (Receipt):** Alternate row striping is avoided. Instead, use thin horizontal dividers. Active line items are highlighted with a Primary Blue left-accent bar (4px wide).
- **Chips:** Small, low-contrast background (10% opacity of the semantic color) with high-contrast text. Used for "Table Occupied," "Takeaway," or "Paid" statuses.
- **Keypad:** The numerical entry for payments uses large 64px square buttons with `rounded-md` corners and `headline-md` typography for error-free entry.
- **Top Navigation:** The header exposes exactly four destinations — **Home**, **Order List**, **History**, and **Setting**. There is intentionally no "Bills" entry: payment is completed at checkout before an order is processed, so unpaid/open bills do not exist in this flow.