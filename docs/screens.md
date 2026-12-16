# Screens

Status: **placeholder** → **built** (matches Figma) → **reviewed** (Mark checked on iPad) → **done**

| Step | File | Figma (Page 34) | Status |
|---|---|---|---|
| Screensaver | `features/screensaver/ScreensaverScreen.tsx` | Mark's "Ruby screensaver prototype" artifact | built (port of the prototype) |
| Intro | `features/intro/IntroScreen.tsx` | `9765:572` | built (title stays English in every language; disco bell = looping video `assets/video/bell-disco.mp4` (fully downloaded first, still first frame meanwhile, soft edges), plunger on top) |
| Language sheet | `features/shared/LanguagePickers.tsx` | `9765:1143` | built |
| Language menu (top bar) | `features/shared/LanguagePickers.tsx` | `9765:1105` | built |
| Find booking | `features/find-booking/FindBookingScreen.tsx` | `9765:609`, `9765:635`; fields `9771:6065` | built (several-matches list is a stand-in) |
| Booking details | `features/booking-details/BookingDetailsScreen.tsx` | `9765:840`, header visuals `9785:7656` | built (4 header visuals in turn, floating) |
| Open balance dialog | same | `9765:991` | built |
| Breakfast dialog | same | `9765:906` | built |
| Billing | `features/data-collection/BillingScreen.tsx` | `9767:4606`, `4750` (split name), `4866` (Myself), `4933` (A company) | built |
| Change name dialog | same (`ConfirmDialog`) | `9767:4668` | built |
| About you | `features/data-collection/AboutYouScreen.tsx` | `9767:4815` | built |
| Signature sheet | `features/data-collection/SignatureSheet.tsx` | `9767:5765` (empty), `9767:5854` (signed) | built (thickness menu: own design) |
| Green option | `features/green-option/GreenOptionScreen.tsx` | `9772:6708` | built |
| Payment overview | `features/payment-overview/PaymentOverviewScreen.tsx` | `9772:6468` | built (receipt fixed to the bottom, rises + fades in) |
| Payment | `features/payment/PaymentScreen.tsx` | `9780:7135`, `9780:7168`; help `9775:6971` | built (demo: tap the terminal to pay; wave turns slowly) |
| Room key | `features/room-key/RoomKeyScreen.tsx` | `9772:6742`; second round `9845:12887` | built (demo: tap the tray; one card per round. No loading/failure states yet: happy flow first) |
| Need another room key? | `features/another-key/AnotherKeyScreen.tsx` + `room-key/KeyCard.tsx` | `9830:12220` | built (number blurred) |
| End: Your key(s) is/are ready | `features/key-ready/KeyReadyScreen.tsx` | `9790:11020`, `9845:12780` → `9790:10742` | built (paw holds the card 1 s, then the QR box; Finalize → bell) |
| Idle warning "Still with us?" | `features/shared/IdleWarning.tsx` + `FlipCounter.tsx` | `9838:12545` (dark) | built |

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
