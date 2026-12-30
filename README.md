# JADY — Phase 1 Design

Animated customer-website prototype for **JADY**, a consultative care platform for the UAE (skin care, hair care, vitamins) — recommendations driven by a branching questionnaire and a neutral Level 1 classification, never by margin.

## Live page
Open `index.html` — a fully self-contained build (images + silent hero film embedded). It includes:
- Animated hero with live counters and a 96% match ring
- Rotating headline word, floating glass cards, marquee
- 8-feature grid with custom SVG icons, AI-classification showcase
- Product cards with match %, consultations, subscription tiers (JD Plus / Premium / Pro)
- Testimonial, FAQ accordion, newsletter — fully responsive

## Demo video
`JADY-Home-Demo.mp4` — a 27s live recording of the page in motion (added in the design workspace).

## Design reference (Figma)
https://www.figma.com/design/NxX4Wh7ipxyZCsQFZz0Yqx/JADY-%E2%80%94-Phase-1

## Status
ALL 14 customer screens are done (AR) + EN storefront (Home/Catalog/Product): Home, Catalog (live filters, search, sort, animated match bars, add-to-cart), Product (gallery, match breakdown, explainer video, price alternatives, sticky buy bar), Auth (login gate before questionnaire & checkout — register/login/forgot with validation cases and auto-return), Questionnaire (branching flow, advice breaks, optional photo upload, animated analysis). Next:, questionnaire, classification result, cart, checkout, consultations, subscription and profile screens follow in the same style.

## Design System v3 — JADY brand identity
Built on the JADY Health & Beauty brand guidelines: Earthy Cocoa `#795D4F`, Warm Caramel `#C59061`, Soft Sand `#ECD5B8`, Alexandria, the official logo and the arc. Colours follow Dubai time (Morning / Afternoon / Evening; internal keys `morning`, `maghrib`, `night`) using brand shades only. Modern Standard Arabic + English.
All 18 customer screens, 18 admin screens and the pharmacy portal use it (AR/EN, responsive). The old mobile mock-ups (`m-*.html`) redirect to their responsive page.
- Edit `src/v2/pages/*.html` (markup) and `src/v2/i18n/*.json` (copy), then run `python3 tools/build_v2.py` to regenerate both languages.
- Tokens: top of `assets/v2/jady.css`. Change a colour there only. White text never goes on Caramel (2.79:1); primary buttons are Cocoa, and Caramel with dark text at night.
- Logo: `assets/v2/brand/logo-{positive,negative,black,white}.svg`, traced from the client's vector file. Never retype or redraw it. Inline use: `{{> logodefs}}` once per page, then `{{> logo}}`.
- Arc patterns: Soft Horizons (page headers, footer), Rhythmic Harmony (cards, empty states), Fluid Motion (3D panels, questionnaire analysis).
- Pictures: rendered from `assets/v2/models.js` + `prod3d.js` with `python3 tools/render_images.py`. Packs are neutral samples without third-party marks.
- Font: Alexandria is self-hosted (`assets/v2/fonts`, SIL OFL). three.js 0.170.0 still loads from jsDelivr; self-host before production (CSP).
- Products and brands are neutral samples (Brand A–H, product types) in `assets/v2/catalog-data.js` and `src/v2`; prices and figures are sample data.

## Screens (AR)
01 Home (index) · 02 Catalog · 03 Product · 04 Auth (gate) · 05 Questionnaire · 06 Result · 07 Cart · 08 Checkout (delivery or pickup) · 09 Smart AI Consultations · 10 Subscription · 11 Profile · 12 Favorites · 13 Order Details · 14 Help & Policies · 15 Loyalty · 16 Care messages · 17 Agent · 18 Wellness
Admin additions (client feedback, 2026-12-28): 16 Camera analysis · 17 Product reviews · 18 Wellness programme.
## EN (LTR)
01-home-en.html · 02-catalog-en.html · 03-product-en.html — same design system, language toggle AR⇄EN.
Note: a "consultation" in JADY = the AI consultation (questions → product + alternatives + match %). No human consultations.
