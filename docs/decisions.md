# Decisions

Newest at the bottom.

- **2026-12-10 · Native SwiftUI app.** Superseded on 2026-12-11. Archived in `../RubyKiosk`.
- **2026-12-11 · Web app instead (React + TS + Vite).** Faster design iteration, hot reload on the real iPad, runs
  anywhere; can still become a native app via Capacitor.
- **Stack:** CSS Modules + tokens (no UI library), Motion, Zustand, Playwright. No router: the journey store decides
  the screen. Kiosk flows aren't URLs, and it keeps Capacitor simple.
- **Fixed 820 × 1180 canvas, scaled to fit.** Figma coordinates used 1:1; iPad Air is scale 1.
- **All branching in `journey/rules.ts`**, pure functions, unit-tested.
- **Guest data in memory only** (GDPR on a public device). Wiped on completion and timeout.
- **Hardware behind contracts, mocked.** Demo panel controls outcomes.
- **Own language switching** with per-key English fallback. JA/KO/ZH show English for now (Mark, 2026-12-10).
- **Fonts:** the client holds the licences for Core Circus and Backlash, including web use (Mark, 2026-12-11).
- **Button pressed state = one letter roll** from the Figma loader, then the action (Mark, 2026-12-11).
- **Hover states kept for mouse only** (`@media (hover: hover)`), for the future website (Mark, 2026-12-11).
- **No service worker yet**: standalone mode works without one; caching would interfere with hot reload.
- **Tests with Playwright only**: logic tests use its runner without a browser, so there's no second test tool.
- **"Open balance:"** label on Booking overview (from Figma 07/10) instead of "Remaining to pay:" (Figma 02).
- **No progress line in the top bar** for now: the newest Find booking frames don't have it.
- **Hosted on GitHub Pages** (`mfromamsterdam/ruby-kiosk`): every push to `main` builds, runs the logic tests and publishes. The iPad home-screen app loads from there; `npm run dev` stays for fast local iteration.
