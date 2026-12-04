# Kirana Khata – UI and scanner fixes

## What changed

- Date picker popovers now render in a portal attached to `document.body`, with viewport-aware positioning. This prevents the calendar from being clipped by the transaction-history card's `overflow-hidden` container or hidden behind adjacent panels.
- Custom select menus use the same portal strategy, with viewport-aware placement, outside-click dismissal, Escape handling and arrow/Enter keyboard selection.
- Camera scanning now explicitly requests a camera stream, attaches it to the preview video before decoding, starts video playback, and decodes from that stream. This addresses the black preview state seen when the decoder had not attached a visible stream to the video element.
- Scanner teardown stops every track from both the stored stream and `video.srcObject`, stops ZXing controls, resets reader references, pauses and detaches the video, and handles late camera permission resolutions after navigation/unmount.
- Added a hardware scanner / manual barcode field as a reliable keyboard-wedge fallback.
- Refreshed card, field, button, navigation, scanner and calendar styling; added responsive camera preview sizing and reduced-motion handling.
- Fixed the bottom navigation CSS so it is hidden on desktop and shown only on mobile. Previously the custom `.bottomnav { display:flex }` rule overrode the responsive utility and caused the mobile bar to appear on desktop widths.

## Files modified

- `app/globals.css`
- `components/DatePicker.js`
- `components/Scanner.js`
- `components/SelectField.js`

## Run and verify locally

```bash
npm install
npm run dev
```

Use `http://localhost:3000` on `localhost` or HTTPS for camera access. In the browser site settings, allow camera permission. A USB/Bluetooth scanner that types as a keyboard can be used through the hardware scanner input on the counter.

For a production check:

```bash
npm run lint
npm run build
```

Camera access is browser-gated: it will not work on an insecure non-local HTTP origin. The package archive intentionally excludes `node_modules`, `.next`, and `package-lock.json`.
