# Architecture

How the app is put together, with Figma analogies where they help.

## The big picture

```
              ┌──────────────────── App ────────────────────┐
              │  KioskCanvas (820 × 1180, scaled to fit)    │
              │   └ screen for journey.currentStep (fades)  │
              │   └ LanguagePickers · IdleWarning · Demo    │
              └───────────────┬─────────────────────────────┘
                              │ reads / calls
   ┌────────────┬─────────────┼──────────────┬───────────────┐
   ▼            ▼             ▼              ▼               ▼
 journey      session      language       services        canvas/idle
 (where are   (the guest:  (chosen lang,  (bookings,      (scale, keyboard,
  we; rules)   memory only) translations)  terminal, keys) "still there?")
```

Screens read what they need from these shared stores. **Screens don't talk to each other**, so changing one screen
can't break another.

## The pieces

| Piece | Figma analogy | Job |
|---|---|---|
| `design-system/tokens.css` | Variables | Every colour, size and timing, named once |
| `design-system/typography.module.css` | Text styles | Font, size, line height, tracking per style |
| `design-system/components` | Components with variants | Buttons, fields, flags, dialogs |
| `features/shared/ScreenScaffold` | Screen template | Top bar, full-canvas content, bottom button row |
| `features/<screen>` | Frames | One screen each, laid out with Figma coordinates |
| `journey/steps.ts` | The list of frames | Every screen in the flow |
| `journey/rules.ts` | Prototype connections | What comes next, including all conditions |
| `journey/journeyStore.ts` | Prototype player | Forward, back, restart |
| `session/sessionStore.ts` | — | The current guest's data, wiped after each guest |
| `services` | Placeholder content | Contracts for hotel systems, mocked for now |
| `app/KioskCanvas` | Frame scaling | Lays everything out at 820 × 1180 and scales it |

## How a tap becomes a new screen

1. Guest taps "Continue check-in". The button plays its letter roll (~0.6 s), then calls `advance()`.
2. `advance()` asks `nextStep('bookingDetails', session)` → `'dataCollection'`.
3. `App` swaps the screen; the old one fades out (and ignores taps), the new one fades in.

For a branch (Payment overview), step 2 looks at the session: money due → Payment, nothing due → Room key.

## State: Zustand

Each store is a small object with data and actions, e.g. `useSession((s) => s.reservation)`. Components re-render only
when the part they read changes. Stores can also be used outside components (`useSession.getState()`), which the
journey rules and tests use.

## Styling: CSS Modules + tokens

Each component has its own `.module.css` (class names can't clash). Values come from `tokens.css` custom properties.
Text styles are shared with `composes: body from '…/typography.module.css'`. CSS line-height behaves exactly like
Figma's, so text boxes have the same heights as in the frames.

## Animation: Motion

`motion/react` for screen fades, sheets sliding up, the bell's press loop and the button letter roll.
Timings live next to the animations and mirror Figma's motion settings.

## Simulated hardware

`services/contracts.ts` defines what the kiosk needs: reservations, payment, key cards. The mocks wait realistically and
return the outcome chosen in the demo panel. Going live = a real implementation of a contract (a web API, or a native
Capacitor plugin for the terminal/encoder) swapped in at `services/index.ts`. No screen changes.

## Capacitor-ready

Relative asset paths (`base: './'`), no router or server-side features, hardware behind contracts, all state in memory.
Wrapping later = `npm i @capacitor/core @capacitor/ios`, `npx cap init`, `npx cap add ios`, build, open in Xcode.
