# Kirana Khata — POS, Billing & Udhaar PWA

This is an in-place upgrade of the existing Kirana Khata Next.js App Router + MongoDB/Mongoose project. Existing Product, Customer, Bill and LedgerTransaction models and existing route paths are retained. New payment routes and reusable UI controls are added.

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended)
- MongoDB 6+; use Atlas or a replica-set deployment for transactions
- npm
- Razorpay account and API keys for UPI checkout (test keys for development)

## Setup
1. Extract the ZIP and open `kirana-khatabook`.
2. Install packages: `npm install`
3. Copy `.env.example` to `.env.local` and fill in the values below.
4. Start: `npm run dev`
5. Open http://localhost:3000
6. Production: `npm run build && npm start`

## Environment variables
```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/kirana_khatabook
NEXT_PUBLIC_APP_NAME=Kirana Khata
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

`NEXT_PUBLIC_RAZORPAY_KEY_ID` is the publishable checkout key only. `RAZORPAY_KEY_SECRET` must remain server-only and must never be prefixed with `NEXT_PUBLIC_`, committed, or exposed to client code. Use matching test credentials in development and live credentials only on HTTPS production.

## Existing and upgraded features
- Existing POS, product catalogue, customer profiles, ledger, print invoice, MongoDB models and API paths retained.
- Reusable decimal-safe text numeric input with `inputMode`, paste sanitization, configurable decimal precision and safe parsing.
- Custom keyboard/touch date picker with month navigation, Today and clear; ledger date-range filtering uses it.
- Custom dropdown controls for units, customers, and payment modes; native number/date/time inputs and native confirmation prompts removed from app screens.
- Camera scanner uses ZXing and explicitly stops scanner controls and every attached `MediaStreamTrack` on stop, scan completion, hidden tab, and unmount. USB/Bluetooth keyboard-wedge scanners continue to work in the POS search field.
- Cash settlement remains direct. Khata and partial-cash checkout update the customer balance and create ledger due entries transactionally.
- UPI checkout opens Razorpay Checkout restricted to UPI. Server creates an INR order, verifies the HMAC signature with a timing-safe comparison, fetches payment details, captures authorized payments, checks captured status/method/order amount, and only then creates a paid bill. Direct `/api/bills` UPI writes are rejected.
- Responsive shell, mobile-safe spacing, sticky desktop bill summary, safe-area-aware install/offline indicators, and zero horizontal page overflow styling.

## Razorpay payment flow
1. Client calls `POST /api/payments/razorpay/order` with the bill total.
2. Server creates a Razorpay INR order and returns its public key ID and order details.
3. Checkout opens with UPI enabled.
4. Client sends Razorpay's order ID, payment ID, signature, and bill lines to `POST /api/payments/razorpay/verify`.
5. Server verifies the signature, fetches and validates the payment, captures it if authorized, checks UPI/captured status and amount, then persists the bill. A client-side success callback alone never marks a bill paid.

## Routes
- `/` — POS counter
- `/products` — product catalogue
- `/customers` — customer profiles
- `/ledger` — KhataBook and Jama receipts with custom date filters
- `/bills/:id/print` — print invoice
- Existing `/api/products`, `/api/products/:id`, `/api/customers`, `/api/customers/:id`, `/api/bills`, `/api/ledger`, `/api/sync`
- New `/api/payments/razorpay/order` and `/api/payments/razorpay/verify`

## Packages
Added `razorpay` for server-side order/payment APIs. Existing `@zxing/browser` is retained. No additional UI/date-picker package is needed; controls are implemented in reusable local components.

## Offline notes and production requirements
- App shell caching and the existing local cash/Khata bill queue are retained. UPI requires a live connection and is never queued as paid offline.
- Do not clear browser site data until queued bills sync. Customer/product creation and Jama receipts require connectivity.
- Use MongoDB replica-set transactions. Configure Razorpay webhooks and reconciliation for production; the interactive checkout flow is signature-verified but a webhook-based reconciliation process is still recommended for delayed/asynchronous payment state changes.
- This project still requires authentication, authorization, tenant isolation, CSRF/rate limiting, audit logging, backups, HTTPS, and GST/tax configuration before public or multi-user production use. Restrict APIs to authenticated store staff before entering real customer data.
