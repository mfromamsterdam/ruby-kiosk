# iPad behaviour

How the web app is made to feel like a native kiosk on iPadOS.

## Full screen (PWA)

- `index.html` has the Apple web-app tags and `public/manifest.webmanifest` (`display: standalone`, portrait).
- Add to Home Screen → opens without Safari's address bar and toolbar.
- Status bar is translucent black; content draws underneath (`viewport-fit=cover`). The designs keep 50 px clear at
  the top and bottom, so nothing important sits under the status bar or home indicator.
- No service worker yet: it would fight hot reloading. Add offline caching (e.g. `vite-plugin-pwa`) when moving
  towards production.

## The canvas

Every screen is designed at 820 × 1180, the iPad Air's screen in CSS pixels. `KioskCanvas` scales that canvas to fit the
window and centres it (scale 1 on the iPad Air in standalone; black bars elsewhere). Figma numbers are used 1:1.

Home-screen mode: iPadOS reports a window ~32 pt shorter than the screen, and doesn't draw the page in that bottom
strip (only the page background). So when the window is only a little short (≤ 60 px), the canvas stays 1:1 and full
width but ends where the window ends (`--canvas-height`, e.g. 1148): everything placed from the top keeps its Figma
position, bottom buttons sit 50 px above the visible edge. The strip shows the screen colour (`global.css`).

## Keyboard

iPadOS doesn't resize the page when the keyboard opens; it covers it and may scroll the page.

- `canvasStore` watches `window.visualViewport` and works out how many canvas pixels the keyboard covers.
- Screens lift their buttons by that amount (Find booking: button stays 50 px above the keyboard, as in Figma 02).
- If iPadOS scrolls the page to reveal a field, it's scrolled straight back: the kiosk never scrolls as a page.
- Fields use `enterkeyhint` (e.g. "search"), `autocapitalize="words"`, no autocorrect, and 20 px text (no auto-zoom).
- Tapping outside a field closes the keyboard.

## Touch

- No pinch zoom, double-tap zoom, text selection, long-press menus or grey tap flashes (`global.css`,
  `installKioskBehaviour.ts`).
- The page itself never scrolls or rubber-bands. Areas that should scroll add the `scrollable` class.
- Buttons act on tap (no pressed state for now); icon buttons and flags shrink slightly while pressed.
- Form screens scroll the focused field (and an open dropdown list) clear of the keyboard; Return jumps to the next field.
- Keyboard focus is set during the tap itself where we move the cursor for the guest (date parts, Change name),
  because iPadOS only opens the keyboard for focus that happens during a tap.
- The signature pad uses `touch-action: none` and follows one finger; extra touches (a resting hand) are ignored.
- Hover styles exist only for mouse devices (`@media (hover: hover)`), ready for the future website.

## Testing on the iPad

`npm run dev` → open the Network address on the iPad → Add to Home Screen. Changes on the Mac hot-reload on the iPad.
If the iPad can't connect: same Wi-Fi? macOS firewall allows Node? Try `http://<your-mac-name>.local:5173`.
