# CLAUDE.md: Ruby check-in kiosk (web)

Read this first in every session. It is the project briefing.

## What this is

A self-service hotel check-in kiosk for Ruby Hotels, built as a high-fidelity **web app** (React + TypeScript + Vite)
that runs full-screen as a home-screen app (PWA) on an **iPad Air 11" in portrait (820 × 1180)**, and in any browser.
Hardware and backend (reservations, card terminal, key encoder) are **simulated**.

Designer: **Mark** (experienced digital designer, not a developer). Mark delivers designs (Figma), interaction specs and
business rules **progressively, one screen at a time**. Explain decisions in designer terms. Prefer simple over clever.
Mark prefers **full file contents** over snippets or diffs.

History: started as a native SwiftUI app (`../RubyKiosk`, archived, not maintained). Switched to web on 2026-12-11.

## Stack (agreed; don't add dependencies without asking)

React 19 + TypeScript (strict) · Vite · CSS Modules + CSS custom-property tokens · Motion (`motion/react`) for animation
· Zustand for shared state · Playwright for tests · three.js for the 3D bell (approved 2026-12-11; plain three.js, no R3F). No UI libraries, no router, no CSS framework.
Future native wrapper: Capacitor (keep code free of server-only assumptions; `base: './'`).

## Working setup

- **GitHub:** `mfromamsterdam/ruby-kiosk` (main branch). Every push builds, runs the unit tests and publishes to
  **https://mfromamsterdam.github.io/ruby-kiosk/** (GitHub Pages, `.github/workflows/deploy.yml`). Mark's iPad has
  that link as a home-screen app, so pushing to main = Mark sees it. Only push when typecheck and tests pass.
- Local copy on Mark's Mac: `~/Desktop/Claude Projects/RubyKioskWeb` (for `npm run dev` hot reload). Claude's device
  shell cannot open the Desktop folder; copy files there with the file-transfer tools when Mark wants a local copy.
- Figma file "Ruby | Design System", key `VF1nuYig0Ln4927VynQSNP`. Kiosk frames: **Page 34** (`9765:571`).
  Form field states: `9771:6449`. Many old versions exist: only use frames Mark links to.
- Images from Figma can be downloaded with curl (www.figma.com is allowed). Fonts come from Mark's `~/Library/Fonts`.
- Verify visually: screenshot at 820 × 1180 and compare side by side with the Figma frame's screenshot.

## Architecture in one minute

```
src/
  main.tsx                 boot: CSS, kiosk behaviour, canvas measuring, idle monitor, <App/>, preloadAssets
  app/                     App (screen per step + overlays), KioskCanvas (820×1180, scaled), canvasStore
                           (scale + keyboard overlap), idleStore, kioskConfig, installKioskBehaviour (no zoom etc.)
  design-system/
    tokens.css             ALL colours, sizes, timings (primitives named after Figma variables + semantic layer)
    typography.module.css  text styles (Figma names); use via `composes:` or className
    fonts.css, global.css  @font-face; iPad rules (no page scroll/zoom/selection/callouts)
    components/            Button, IconButton, Flag, LanguageOption, TextField, ComboBox, DateField,
                           SegmentedControl, Stepper, ConfirmDialog, SignaturePad, InfoSheet, BreakdownCard,
                           TextLink, ScrollIndicator, Reveal (stagger reveal), icons, PlaceholderNote
  features/<screen>/       one folder per screen; data-collection = FormScreen, Billing, AboutYou, SignatureSheet;
                           room-key (+ KeyCard), another-key, key-ready (the End screen);
                           features/shared = ScreenScaffold+TopBar, LanguagePickers, IdleWarning
  journey/                 steps.ts (all screens), rules.ts (ALL branching, pure), journeyStore (advance/back/restart)
  session/                 sessionStore: the current guest. Memory only, wiped on restart
  models/                  Reservation, GuestDetails (+ pure form checks), money (cents)
  services/                contracts.ts + mocks/ (reservations, payment, key cards, demoStore, sampleBookings)
  i18n/                    languages (15), strings/en|de|it, translate, languageStore, useT, format (dates/times),
                           countries (ISO codes, names via Intl.DisplayNames, type-to-filter)
  debug/                   DemoPanel (long-press bottom-left 2 s, or Shift+D), ComponentGallery
  features/intro/bell3d/   Bell lab bells: HybridBell + TileSpinner (drawing, only tiles turn; default),
                           Bell3D + BellScene + shaders (full 3D), spin (shared touch), settings
  lab/                     Bell lab page (bell-lab.html = 2nd Vite entry): Intro + 3D bell + tuning sliders
tests/unit                 logic tests (Playwright runner, no browser)
tests/e2e                  walkthroughs in WebKit at 820 × 1180
```

## Rules (do not break these)

1. **Screens never decide where to go next.** They update the session and call `advance()`. All branching lives in
   `journey/rules.ts`. Keep `docs/journeys.md` in sync. Journey changes need a test in `tests/unit/journey.spec.ts`.
2. **Tokens only.** No raw hex, font names or magic numbers in components except Figma layout coordinates inside a
   screen's own CSS module. Missing token → add it to `tokens.css` (primitive named after the Figma variable).
3. **No hard-coded guest-facing text.** Use `t('screen.element')`. Add keys to `strings/en.ts` first, then de/it.
   Developer-only text (demo panel, placeholders) may be plain English.
4. **Guest data stays in memory.** Never persist the session (no localStorage). `restart()` wipes it.
5. **Services through contracts.** Screens import `services` from `src/services`; only `services/index.ts` knows mocks.
6. **Pixel-perfect:** screens are laid out on the 820 × 1180 canvas with Figma's coordinates. Compare screenshots.
7. **New component → add it to `debug/ComponentGallery.tsx`.** New screen → step + rule + entry in `App.tsx` SCREENS
   + `docs/screens.md`.
8. Display fonts (Core Circus, Backlash) have one weight: never bold them (global.css resets headings).
9. `npm run typecheck` and `npm test` must pass before handing over.

## Conventions

- Stagger reveal on every check-in screen and overlay: headline = `RevealHeadline`, other parts = `Reveal`,
  inside a `RevealGroup` (ScreenScaffold already has one; footer buttons come last). New screens: use them too.
- Text styles: Figma names (`display`, `headline`, `sheetTitle`, `title`, `body`, `bodyStrong`, `button`, `label`).
- Test ids: `data-testid="screen-element"` (kebab-case).
- Buttons: pressed state = colour change (Figma `9823:11828`): yellow → yellow-700; outlines lighten on dark, darken on paper.
- Form fields: autocomplete off (shared kiosk). Pressed = Figma's hover fill. Dropdown list sits 5 px below the field. Shared field CSS lives in `TextField.module.css`; wrap roots carry `data-field`.
- Languages: EN, DE, IT translated (drafts). JA/KO/ZH show English for now. Others fall back to English per key.
- Automated browsers (`navigator.webdriver`) get fast mode and no idle timeout.

## Commands

`npm run dev` (prints a Network URL for the iPad) · `npm run build` · `npm run preview` · `npm run typecheck` ·
`npm test` (all) · `npm run test:unit` · `npm run test:e2e` (first time: `npx playwright install webkit`).
In the cloud workspace: `PW_CHANNEL=chrome npm test` (WebKit can't be downloaded there).

## Status

See `docs/screens.md` and `docs/roadmap.md`.
Done: foundation + Screensaver (attract loop, tap → bell) + Intro (title stays English), language sheet & menu, Find booking (all field states), Booking overview + 2 info dialogs,
Data collection (Billing with name change + Myself/Company, About you with nationality + date of birth, signature
sheet), Green option, Payment overview (receipt), Payment (terminal, success, help sheet), Room key (1 or 2 cards), Need another room key?,
End "Your key is ready" (paw film → QR box, Finalize → bell), "Still with us?" idle overlay (flip card 15 → 0). Experiment: bell in the Bell lab (…/ruby-kiosk/bell-lab.html): hybrid (drawing + turning tiles, default) and full
3D (`#hybrid=0`); not in the check-in yet. Dome assets: `tools/bell-hybrid/make_dome_assets.py` (Python, dev only).
Next: whatever Mark sends.
