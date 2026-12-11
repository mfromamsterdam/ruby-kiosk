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
| `Button` | `primary` (yellow tape) / `secondary` (hairlines + rough outline). Rough edges are Figma SVGs used as CSS masks. **Pressed:** letters roll up once (Figma loader), then `onPress` runs. |
| `RollingText` | The roll itself; timing in `rollTiming.ts` |
| `IconButton` / `CircleIcon` | 50 px round: back, close, plus. Tones `dark`, `darkSubtle`, `light` |
| `TextField` | Figma Forms: empty, filled, hint + helper, optional, focused (white underline), error (red underline + message), disabled. Hover (white 20%) only with a mouse |
| `Flag` | 50 px flag with 60 px selection ring |
| `LanguageOption` | Flag + native name; sheet (80 px, highlighted cell) and menu (70 px) variants |
| `InfoSheet` | Light dialog sliding up; title, message, optional extra, OK button, ✕ |
| `BreakdownCard` | White rough-edged card of amounts |
| `ScreenScaffold` (features/shared) | Screen template with per-step top bar and bottom buttons |

All components are in the **Component gallery** (demo panel → Component gallery), in the current language.
