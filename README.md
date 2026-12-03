# Book Worm

**Book Worm** is a responsive React e-commerce bookstore frontend, built as a capstone project.
It covers a complete customer journey, from logging in to browsing, buying and managing orders.

> This is a **frontend-only** project. All books, users and orders are mock data, payment is
> **simulated**, and there is no backend, database or real payment processing.

## Customer journey implemented

1. **Login**: mock sign-in with inline validation. Protected pages send you to Login and bring you back afterwards.
2. **Home**: category cards, featured books (best rated, in stock) and a **Buy Again** section built from your delivered orders.
3. **Catalogue**: search by title or author, filter by category and publisher, and sort by rating, title or price. Filters live in the URL, so a filtered view can be shared or bookmarked.
4. **Product Details** (`/books/:id`): cover, author, category, publisher, rating, price, description, tags, stock state, estimated delivery date, a quantity selector and related books. Unknown IDs show a "Book not found" page.
5. **Cart**: quantity controls limited by stock, remove with feedback, a coupon field (try `BOOK10`) and a live order summary.
6. **Checkout**: choose a saved address or enter a new one, optionally redeem gift points, and review the totals.
7. **Payment**: simulated **Credit / debit card**, **UPI / Wallet**, **Cash on Delivery** and **PayPal**.
8. **Confirmation**: the order is saved in the browser, with an estimated delivery date and a **48-hour cancellation window**.
9. **My Orders**: newest-first order history, expandable order details, cancellation while eligible, and **Buy Again** for delivered orders.

## Key features

- **Responsive layouts** for phones, tablets and desktops.
- **Local SVG book covers** in `public/images/covers`, with no external image requests.
- **Cart, session, checkout progress and orders** persisted with `localStorage`.
- **Mock authentication** with a session that holds only `id`, `name` and `email`.
- **Stock limits and out-of-stock handling**: quantities cannot exceed stock (including copies already in the cart), low-stock messages, and disabled controls for unavailable books.
- **Accessibility-minded controls**: skip link, visible focus styles, semantic headings, labelled controls, inline form validation with messages linked to their fields, and live-region feedback for cart and stock changes.
- **Simulated payments only**: no real charges and no real refunds, and the interface says so.
- **No sensitive payment data is stored** (see [Security notes](#security-notes)).

## Technology stack

| Area | Choice |
| --- | --- |
| UI library | [React](https://react.dev) 18 |
| Build tool | [Vite](https://vite.dev) 6 |
| Routing | [React Router](https://reactrouter.com) 6 |
| Icons | [Lucide React](https://lucide.dev) |
| Styling | Plain CSS with design tokens (CSS custom properties) |
| Persistence | Browser `localStorage` |
| Linting | [Oxlint](https://oxc.rs) (run with `npx`), configured in `.oxlintrc.json` |
| AI assistance | IBM Bob |

## Local setup

**Prerequisites:** a current version of [Node.js](https://nodejs.org) (Vite 6 needs Node 18 or newer) and npm.

```bash
# 1. Clone the repository and enter the project folder
git clone https://github.com/angelinaleon/bookstore-capstone.git
cd bookstore-capstone

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Vite prints the local URL when it starts. By default it is **http://localhost:5173**.

Other commands:

```bash
npm run build         # production build into dist/
npm run preview       # serve the production build locally
npx oxlint src server netlify # lint the source code, server and functions
```

`oxlint` is not listed in `package.json`, so `npx` downloads it the first time you run it.

## AI recommendation service

Recommendation explanations are written by an LLM through a shared core module ([`server/reasonsCore.js`](server/reasonsCore.js)) accessed via two adapters:
1. **Local Node proxy** ([`server/index.js`](server/index.js)): for local development, bound to `127.0.0.1:8787`.
2. **Netlify Function** ([`netlify/functions/recommendation-reasons.js`](netlify/functions/recommendation-reasons.js)): serverless endpoint routed to `/api/recommendation-reasons` on deployed environments.

Both adapters keep the ICA API key strictly on the server/function side, so it is never sent to the browser. The implementation uses only standard web and Node APIs (`fetch`, `TextEncoder`/`TextDecoder`, `node:http` locally) with no extra runtime dependencies.

### Environment variables

For local development, create a `.env` file in the project root. It is git-ignored (`.env` and `.env.*`), so never commit it:

```bash
ICA_API_KEY=<your ICA API key>
ICA_MODEL=<your ICA model name>
# Optional:
# ICA_BASE_URL=https://api.servicesessentials.ibm.com/v1
# PORT=8787
```

| Variable | Required | Description |
| --- | --- | --- |
| `ICA_API_KEY` | yes | Bearer token sent to ICA. Server-side only; never prefix it with `VITE_`. On Netlify, flag as "Contains secret values". |
| `ICA_MODEL` | yes | Model name sent in the chat completions request. |
| `ICA_BASE_URL` | no | Defaults to `https://api.servicesessentials.ibm.com/v1`. Must be HTTPS (plain HTTP is accepted only for a loopback address). |
| `PORT` | no | Port the local proxy listens on. Defaults to `8787` (local proxy only). |

### Netlify deployment & secrets configuration

Netlify serves the static frontend from `dist/` and runs the serverless function at `netlify/functions/recommendation-reasons.js`, routed to `/api/recommendation-reasons`.

**Rules for Netlify environment variables:**
- **Never commit secrets to `netlify.toml`** or repository files.
- **Never prefix server secrets with `VITE_`** (which would bake them into the client bundle).
- **Scope:** Variable scope must include **Functions** (or All scopes).
- **Secret flag:** `ICA_API_KEY` must have **"Contains secret values"** enabled so it is masked in logs/UI and unmasked only in runtime functions.
- **Deploy requirement:** Environment variable changes take effect on the **next deploy**. Trigger a new deploy (or deploy preview) after updating variables.

#### Setting variables in Netlify UI
1. Go to **Site configuration** > **Environment variables**.
2. Click **Add a variable** > **Add a single variable**.
3. Add `ICA_API_KEY`: set value to your key, check **Contains secret values**, ensure scope includes **Functions**.
4. Add `ICA_MODEL`: set value to your model name, ensure scope includes **Functions**.
5. (Optional) Add `ICA_BASE_URL` if using a custom endpoint.
6. Trigger a new deploy (e.g. **Deploys** > **Trigger deploy** > **Clear cache and deploy site**).

#### Setting variables via Netlify CLI
```bash
netlify env:set ICA_API_KEY <your-api-key> --secret
netlify env:set ICA_MODEL <your-model-name>
# Optional:
# netlify env:set ICA_BASE_URL https://api.servicesessentials.ibm.com/v1
```

### Local development options

To run the application with AI-generated reasons locally, choose either option:

- **Option A: Local proxy + Vite dev server (two terminals)**
  ```bash
  # Terminal 1: start the AI proxy (binds to 127.0.0.1:8787)
  npm run server

  # Terminal 2: start the Vite dev server
  npm run dev
  ```
  Vite's dev proxy in [`vite.config.js`](vite.config.js) automatically forwards `/api` requests to `http://127.0.0.1:8787`.

- **Option B: Netlify CLI**
  ```bash
  netlify dev
  ```
  Starts both the static frontend and the Netlify Function locally under a single port.

### Rate limiting, timeouts and template fallback

- **Rate limiting:**
  - Netlify Function uses built-in code-based rate limiting (`config.rateLimit` in the function file): **30 requests per minute per IP**. Note that Netlify rate-limit enforcement can lag by up to ~10 seconds after the limit is reached.
  - Local server enforces an in-memory limit of **30 requests per minute per IP**.
- **Timeouts and limits:**
  - The upstream call to ICA times out after **15 seconds** (well within Netlify's 60-second synchronous function limit), returning a clean `502 { "error": "Unavailable" }` instead of an unhandled platform kill.
  - Request body size is capped at **16 KB** (max 5 recommendations per request).
- **Template fallback:**
  - The application functions fully without the AI service. Deterministic template reasons (e.g. `Because you bought "The Midnight Ledger" (also in Mystery).`) are generated immediately from the in-memory knowledge graph.
  - If the function/proxy is stopped, misconfigured, times out, is rate-limited, or fails, the client seamlessly retains the template reasons with no errors shown to the user.

`POST /api/recommendation-reasons` accepts `{ "recommendations": [{ "bookId", "title", "evidence": [{ "seedTitle", "via", "label", "source" }] }] }`
and returns `{ "reasons": { "<bookId>": "<one sentence>" } }`. Only book IDs, titles and evidence labels are sent to the LLM. Server logs contain only structured metadata without sensitive keys, payloads, or upstream bodies.

## Demo credentials

| Field | Value |
| --- | --- |
| Email | `demo@example.com` |
| Password | any non-empty value |

This is **mock authentication only**. The login screen accepts any non-empty email and password
and never checks the password against anything; the password is not stored.

Signing in as `demo@example.com` gives you the demo account: one saved address, 1,250 gift points
and two previous delivered orders, which power **Buy Again** and **My Orders**. Any other email
signs in too, but starts with no saved addresses, no points and no order history.

## Coupons and points

**Coupons** (case-insensitive):

| Code | Effect |
| --- | --- |
| `BOOK10` | 10% off the order |
| `WELCOME10` | $10 off the order |
| `BOOKS15` | 15% off, capped at $15 |

**Gift points:** 100 points = $1.00. Points are applied at the end, after tax and delivery, so they
never reduce the tax. The demo account starts with 1,250 points.

**Tax and delivery are simulated rules**, not real tax or shipping logic:

- Tax is 8% of the subtotal after any coupon discount.
- Delivery costs $4.99, and is free when the discounted subtotal is $35.00 or more.
- All prices are in USD.

## Project structure

```text
bookstore-capstone/
├── netlify/
│   └── functions/          # Serverless functions (recommendation-reasons.js)
├── public/
│   └── images/covers/      # 15 local SVG book covers (bk-001 ... bk-015)
├── server/
│   ├── index.js            # Local Node proxy (127.0.0.1:8787)
│   └── reasonsCore.js      # Shared transport-independent LLM reasoning core
├── src/
│   ├── pages/              # Route-level screens: Home, Catalogue, Product, Cart,
│   │                       #   Checkout, Payment, Confirmation, My Orders, Login, Not Found
│   ├── components/
│   │   ├── books/          # Book card and grid, add-to-cart button, catalogue filters
│   │   ├── cart/           # Cart item, coupon form, order summary
│   │   ├── checkout/       # Address, card form, gift points, price rows, step indicator
│   │   ├── home/           # Hero, category and benefits sections
│   │   ├── layout/         # Header and footer
│   │   ├── orders/         # Order card, details, status badge, cancel flow
│   │   ├── product/        # Product details and not-found state
│   │   └── ui/             # Shared UI: button, fields, stepper, toast, empty state, rating
│   ├── context/            # Auth, cart and toast providers
│   ├── hooks/              # useAuth, useCart, useRecommendations, useCatalogueFilters, ...
│   ├── data/               # Mock books, categories, coupons, users and orders
│   ├── utils/              # Pricing, cart, order store, bookGraph, recommendationApi, ...
│   ├── styles/             # Plain CSS split by area (ui, layout, books, cart, checkout, ...)
│   ├── App.jsx             # Routes
│   ├── main.jsx            # Providers and app entry
│   └── index.css           # Design tokens, base styles, style imports
├── .oxlintrc.json          # Oxlint configuration
├── index.html
├── netlify.toml            # Netlify build & function directory configuration
├── package.json
└── vite.config.js
```

## Testing and quality checks

The repository does **not** contain an automated test suite. Quality checks were done as follows.

**Commands you can run:**

```bash
npx oxlint src server netlify # static analysis on frontend, server and Netlify functions
npm run build                 # confirms the app compiles and bundles
```

**Browser checks during development.** As each feature was finished, it was exercised in headless
Chrome with temporary scripts that drove the real UI. These scripts were deleted afterwards and
are **not** part of the repository. The checks covered, among other things:

- login validation and redirects
- cart quantities, stock limits and coupons
- checkout address validation and gift points
- simulated payment methods, including a declined card
- order confirmation and cancellation
- My Orders, Buy Again, and the Product Details page for in-stock, low-stock, out-of-stock and unknown book IDs

**Responsive testing.** Layouts were checked at **375px**, **768px** and **1440px** widths, looking
for horizontal scrolling and broken layouts, and screenshots at those sizes were reviewed.

**Accessibility.** Accessible controls and focus styles were built in, and some keyboard tabbing
was checked in the browser. A full keyboard-only walkthrough, screen-reader testing and a formal
accessibility audit have **not** been done.

## How IBM Bob was used

IBM Bob worked as an AI pair-programming assistant throughout the project. It helped with:

- **Planning**: breaking the customer journey into steps and designing the folder structure.
- **Mock-data generation**: the fictional books, categories, coupons, users and orders.
- **Reusable components**: shared UI such as the book card, quantity stepper, form fields and toasts.
- **Code review**: spotting bugs and lint problems, and keeping money handling in integer cents.
- **Responsive refinement**: adjusting layouts after reviewing screenshots at different widths.
- **Test planning**: writing the browser check lists and manual test checklists.
- **Debugging**: for example, a Cash on Delivery order that showed a card's last four digits.

All generated changes were reviewed and manually tested before being kept.

## Limitations

- Mock data only: the catalogue, users and seeded orders are fictional.
- No backend or database.
- No production-grade authentication: any non-empty password is accepted.
- No real payment processing.
- No actual refunds. Cancelling an order only changes its status in the browser.
- Orders persist only in the browser's `localStorage`, so clearing site data or switching browsers
  removes them.
- Not production-ready. This is a capstone demonstration.

## Security notes

- **Passwords are never persisted.** The password is checked only for being non-empty and is not saved.
- **Sensitive payment details are never stored.** Full card numbers, CVV, expiry dates, UPI IDs and
  wallet details live only in component state while the form is open. Only the payment method and,
  for cards, the last four digits are saved with an order.
- **Payment is simulated.** Nothing is sent to any payment provider, and no real charge or refund occurs.
- The session stored in `localStorage` contains only the user's `id`, `name` and `email`.
- `localStorage` is not a secure store. A real deployment would need server-side authentication,
  server-side orders and a real payment provider.

## Author

Built by Angelina Leon as a capstone project, with assistance from IBM Bob.
