# Design system

Everything visual is defined once in `src/design-system`. Screens use these names, never raw values.

## Colour (`tokens.css`)

Primitives mirror Figma variables; semantic tokens say what a colour is for.

| Semantic | Primitive | Value |
|---|---|---|
| `--color-background` | `--neutral-900` (Neutral/Dark) | #231F1F |
| `--color-surface` | `--neutral-800` | #342E2E |
| `--color-surface-raised` | `--neutral-700` | #3A3535 |
| `--color-text-primary` | `--neutral-0` | #FFFFFF |
| `--color-text-secondary` | `--neutral-300` | #A0A4A1 |
| `--color-accent` | `--yellow-500` (Yellow) | #F3F077 |
| `--color-divider` | `--neutral-500` (Medium) | #6A6D6B |
| `--color-hairline` | `--neutral-600` | #464241 |
| `--color-danger` | `--red-500` | #FF3365 |
| `--color-paper` | `--paper-0` | #F7F7F6 |
| `--color-scrim` / `--color-dialog-scrim` | black 60% / 50% | |
| Field: label / fill / strong fill / hint / disabled text / helper | neutral-200 / white 7% / white 20% / white 50% / white 65% / neutral-500 | |

## Typography (`typography.module.css`)

| Style | Font | Size / line height / tracking | Figma source |
|---|---|---|---|
| `display` | Core Circus | 100 / 105% / −10 | "Ring to check in" |
| `heading` | Core Circus | 56 / 105% / −5.6 | provisional |
| `headline` | Backlash Small Caps | 90 / 80% | Find booking title, guest name |
| `sheetTitle` | Backlash Small Caps | 70 / 80% | Dialog titles |
| `bellLabel` | Core Circus | 24 / 105% / −2.4 | "PRESS" |
| `title` | Open Sans SemiBold | 24 / 160% | Dates |
| `body` | Open Sans Regular | 20 / 160% | Running text, fields |
| `bodyStrong` | Open Sans SemiBold | 20 / 160% | "Remaining to pay" |
| `button` | Open Sans SemiBold | 20 / 160% | Buttons, "EN" |
| `label` | Open Sans Bold | 20 / 160% | Language names |
| `caption` | Open Sans Regular | 16 / 150% | provisional |

Fonts are WOFF2 in `src/assets/fonts`. Brand display fonts have one weight; headings are never fake-bolded.

### Character coverage (checked 2026-12-10)

| Font | Missing |
|---|---|
| Core Circus | Turkish ğ Ğ ı İ; Dutch ĳ |
| Backlash Small Caps | Polish ń; Czech č ď ě ň ř ť ů; Dutch ĳ |
| Open Sans | complete for all Latin-script languages |

Japanese, Korean, Chinese fall back to system fonts.

## Components

| Component | Notes |
|---|---|
| `Button` | `primary` (yellow tape) / `secondary` (hairlines + rough outline, white text) / `secondaryLight` (same on light dialogs, black text). Rough edges are Figma SVGs used as CSS masks. Pressed state: none for now (letter roll parked 2026-12-11) |
| `IconButton` / `CircleIcon` | 50 px round: back, close, plus, reset, thickness. Tones `dark`, `darkSubtle`, `light`, `pad` (white 10%, on the signature pad) |
| `TextField` | Figma Forms: empty, filled, hint + helper, optional, focused (white underline), error (red underline + message), disabled. Hover (white 20%) only with a mouse. Helper text 18 px neutral-400 as on the screens (the Forms frame says 20 px neutral-500) |
| `ComboBox` | Dropdown you can type in (Figma Forms → Dropdown `9771:6157`): chevron, white underline when open, black list with 50 px rows, chosen row red |
| `DateField` | DD / MM / YYYY typed in place; hops day → month → year; backspace goes back; paste a whole date |
| `SegmentedControl` | Side-by-side choice ("Myself / A company"): grey outline, chosen = red |
| `Stepper` | Billing / About you: done ✓, current number, upcoming ring + dot, red line between done steps |
| `ConfirmDialog` | Centred light card with rough edges, outlined + yellow button ("Change guest's name?") |
| `SignaturePad` | Finger drawing kept as lines, so ink colour (5 dots) and thickness (1 / 4 / 8 px menu) restyle the whole signature; reset clears |
| `Flag` | 50 px flag with 60 px selection ring |
| `LanguageOption` | Flag + native name; sheet (80 px, highlighted cell) and menu (70 px) variants |
| `InfoSheet` | Light dialog sliding up; title, message, optional extra, OK button, ✕. `HelpSheet` (features/shared) = the "I need help" version on Payment and Room key |
| `TextLink` | Text button with a 2 px underline ("Keep daily room cleaning", "I need help"). Sizes `md` 20 / `sm` 18, tones `light` / `muted` |
| `BreakdownCard` | White rough-edged card of amounts |
| `ScrollIndicator` | 50 px "more below" circle with a down arrow (Figma `9767:2192`). Hides by shrinking to 24 px and fading; when it shows again, a fresh arrow rolls in from the top. 30 px from the bottom (or above the keyboard). Tap = scroll to the end |
| `ScreenScaffold` (features/shared) | Screen template with per-step top bar and bottom buttons. Scrolling screens pass `topBar={{ blurred, condensed, subtitle }}`: progressive blur (5 layers, `--top-blur-max`), and when condensed the progress line moves up 24 px and the subtitle fades in (y 102 → 72), 400 ms |

All components are in the **Component gallery** (demo panel → Component gallery), in the current language.

### Error wiggle

Only when the guest taps Continue (or another "go on" button such as Find booking) while fields have errors:
each field box with an error (TextField, ComboBox, DateField, SegmentedControl) wiggles once, 320 ms
(`--duration-wiggle`), again on every tap. The label and message stay still. A field that shows an error later for
another reason (e.g. Company name appearing after "A company") doesn't wiggle. How: `design-system/wiggle.ts`
(`wiggleInvalidFields`) restarts the CSS animation `.field-wiggle` (global.css) on each moving part; fields mark
their root `data-field` + `data-invalid` and the moving part `data-wiggle`. Don't read duration tokens in JavaScript: the
production build shortens `320ms` to `.32s`, which once made the wiggle last 0.32 ms on the live site (tests run the
unbuilt app, so they didn't catch it).
Off with reduced motion.

Signature pad: the "Sign here" placeholder fades out the moment a finger touches the pad.
