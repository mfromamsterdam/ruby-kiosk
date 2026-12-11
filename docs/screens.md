# Screens

Status: **placeholder** → **built** (matches Figma) → **reviewed** (Mark checked on iPad) → **done**

| Step | File | Figma (Page 34) | Status |
|---|---|---|---|
| Intro | `features/intro/IntroScreen.tsx` | `9765:572` | built |
| Language sheet | `features/shared/LanguagePickers.tsx` | `9765:1143` | built |
| Language menu (top bar) | `features/shared/LanguagePickers.tsx` | `9765:1105` | built |
| Find booking | `features/find-booking/FindBookingScreen.tsx` | `9765:609`, `9765:635`; fields `9771:6065` | built (several-matches list is a stand-in) |
| Booking details | `features/booking-details/BookingDetailsScreen.tsx` | `9765:840` | built |
| Open balance dialog | same | `9765:991` | built |
| Breakfast dialog | same | `9765:906` | built |
| Billing | `features/data-collection/BillingScreen.tsx` | `9767:4606`, `4750` (split name), `4866` (Myself), `4933` (A company) | built |
| Change name dialog | same (`ConfirmDialog`) | `9767:4668` | built |
| About you | `features/data-collection/AboutYouScreen.tsx` | `9767:4815` | built |
| Signature sheet | `features/data-collection/SignatureSheet.tsx` | `9767:5765` (empty), `9767:5854` (signed) | built (thickness menu: own design) |
| Green option | same | — | placeholder |
| Payment overview | same | — | placeholder |
| Payment | same | — | placeholder (simulation works) |
| Room key | same | — | placeholder (simulation works) |
| End | same | — | placeholder (auto-return works) |
| Idle warning | `features/shared/IdleWarning.tsx` | — | placeholder (behaviour works) |

| Bell lab: hybrid bell (default) | `features/intro/bell3d/HybridBell.tsx` + `TileSpinner.ts` | the Intro bell images | experiment: drawing as is, only the tiles turn |
| Bell lab: full 3D bell | `features/intro/bell3d/Bell3D.tsx` + `BellScene.ts` (`#hybrid=0`) | style: the Intro bell images | experiment |

Shared layout for Billing and About you: `features/data-collection/FormScreen.tsx` (headline, stepper, form, button
80 px below the form or 50 px from the bottom). Scrolling follows Figma "Scroll up and down" (`9767:2192`): only when
the form doesn't fit; then progressive blur under the top bar, step name in the top bar once the stepper scrolls under
it, and a scroll indicator while the button is out of view.

Not yet assigned on Page 34: `9767:5947` (Intro variant), `9765:1238`, `9765:1220` / `9767:2119` (Nav bar with progress
line), `9767:5102` / `9767:5174` (older About you).
Ignored (older versions): `9765:2403`, `9765:1974` (Kenan Karaman frames).
Progress line in the top bar: shown on Billing and About you (as in their frames), not yet elsewhere.
