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

## Redesign v2
Olive · champagne · cream identity; colours follow Dubai time (morning / maghrib / night); Modern Standard Arabic + English; three.js scenes.

Pilot screens (AR / EN): `index.html` / `01-home-en.html`, `03-product*`, `04-auth*` (phone OTP, no password), `05-questionnaire*` (≤ 8 questions), `06-result*` (step options: best fit / arrives today / lower price), `08-checkout*` (hosted payment only, no card fields), `admin-01-dashboard*` (date presets, emirates, inventory alerts, approvals).
All 17 customer screens and 14 admin screens now use v2 (AR/EN, responsive). The old mobile mock-ups (`m-*.html`) redirect to their responsive page.

- Edit `src/v2/pages/*.html` (markup) and `src/v2/i18n/*.json` (copy), then run `python3 tools/build_v2.py` to regenerate both languages.
- Shared: `assets/v2/jady.css` (tokens + components), `assets/v2/jady.js` (light, interactions), `assets/v2/jady-3d.js` (three.js: hero arch + light motes, ambient panels, 360° product bottle; still frame under reduced motion, SVG fallback without WebGL).
- three.js 0.170.0 and fonts load from jsDelivr / Google Fonts; self-host before production (CSP).
- All names, prices and figures are sample data.

## Screens (AR)
01 Home (index) · 02 Catalog · 03 Product · 04 Auth (gate) · 05 Questionnaire · 06 Result · 07 Cart · 08 Checkout (delivery or pickup) · 09 Smart AI Consultations · 10 Subscription · 11 Profile · 12 Favorites · 13 Order Details · 14 Help & Policies
## EN (LTR)
01-home-en.html · 02-catalog-en.html · 03-product-en.html — same design system, language toggle AR⇄EN.
Note: a "consultation" in JADY = the AI consultation (questions → product + alternatives + match %). No human consultations.
