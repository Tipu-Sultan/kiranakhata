# In-place upgrade notes

## Modified files
- `package.json` — added the `razorpay` server SDK.
- `.env.example` — added public Razorpay key ID and server-only key ID/secret.
- `README.md` — setup, payment flow, routes, offline notes and production checklist.
- `app/page.js` — reusable numeric inputs, custom dropdowns, custom product suggestions, responsive tablet split, Razorpay UPI flow and printable-bill link.
- `app/ledger/page.js` — custom customer/payment dropdowns, decimal-safe Jama amount, custom date-range filtering, error/loading handling.
- `app/products/page.js` — decimal-safe price/stock inputs, custom unit dropdown, custom destructive-action confirmation.
- `app/api/bills/route.js` — server-derived payment breakdown, stricter cash/Khata/partial validation, rejects direct unverified UPI bill creation.
- `models/Bill.js` — payment status and Razorpay order/payment reference fields.
- `components/Scanner.js` — scanner control cleanup, explicit MediaStreamTrack stopping, route/unmount/visibility cleanup and permission-race protection.
- `components/PWARegister.js` — safer install prompt handling, non-overlapping offline/install indicators and accurate offline messaging.
- `app/globals.css` — touch target, responsive shell, safe-area and overflow refinements.

## New files
- `lib/inputValidator.js`
- `components/NumericInput.js`
- `components/DatePicker.js`
- `components/SelectField.js`
- `components/ConfirmDialog.js`
- `app/api/payments/razorpay/order/route.js`
- `app/api/payments/razorpay/verify/route.js`

## Validation performed
- Node syntax checks passed for API routes, models, and library modules.
- Numeric sanitizer smoke tests passed for trailing decimals, precision limits, invalid characters, multiple decimal points and safe parsing.
- Static scan found no native number/date/time inputs, native select tags, datalists, or browser `confirm()` calls in app/component source.
- `npm install` timed out in the build environment. Therefore `npm run lint`, `npm run build`, browser/device testing and live Razorpay test transactions have not been completed here.
