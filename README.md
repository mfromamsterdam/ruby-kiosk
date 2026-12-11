# Ruby check-in kiosk

A self-service hotel check-in kiosk, built as a web app that runs full-screen on an iPad (11", portrait) and in any
browser. Reservations, the card terminal and the key-card encoder are simulated.

## Open it

**https://mfromamsterdam.github.io/ruby-kiosk/**: on the iPad, open it in Safari → **Share → Add to Home Screen**.
It then opens full-screen like an app. Every change pushed to GitHub appears there automatically
(close and reopen the app to load the newest version).

**Bell lab** (playground for the 3D bell, separate from the check-in):
**https://mfromamsterdam.github.io/ruby-kiosk/bell-lab.html**. Add it to the Home Screen too; it becomes its own app.
"Tune" opens sliders; the values are saved in the link, so send the link to keep a version.
Two bells: the drawing with turning tiles (default) and a full 3D model (slider "Bell", or add `#hybrid=0`).

The steps below are only needed to run it from your Mac with instant hot reload.

## First-time setup (Mac)

1. Install **Node.js 22 or newer**: download the LTS installer from nodejs.org (or `brew install node`).
   Check in Terminal: `node -v`.
2. In Terminal, go to this folder and install:
   ```
   cd ~/Desktop/"Claude Projects"/RubyKioskWeb
   npm install
   ```

## Run it

```
npm run dev
```

It prints two addresses:

- **Local** (`http://localhost:5173`): open on the Mac. The kiosk is scaled to fit the window.
- **Network** (e.g. `http://192.168.1.23:5173`): open this on the iPad (same Wi-Fi).

Changes appear instantly on both (hot reload). Stop with `Ctrl + C`.

The first time, macOS may ask whether Node may accept incoming network connections: allow it, or the iPad can't connect.

## Install on the iPad as a kiosk app

1. On the iPad, open the **Network** address in Safari.
2. Tap **Share → Add to Home Screen**.
3. Open it from the home screen: it runs full-screen, without Safari's address bar or toolbar.
4. For a real kiosk, lock the iPad to the app with **Guided Access**
   (Settings → Accessibility → Guided Access; then triple-click the top button inside the app).

The home-screen app still loads from your Mac, so keep `npm run dev` running while testing.

## Try it

- Tap anywhere on the bell to start. Flags switch language; **+** shows all 15.
- On Find booking, type a last name:

| Last name | What happens |
|---|---|
| **Toonen** | Mark Toonen: room paid, €40 city tax open, breakfast not added, 1 dog. Main test case |
| Murphy | €40 due, breakfast not added |
| Becker | Only city tax due, breakfast included |
| Rossi | Fully prepaid: skips Payment |
| Jansen | Two bookings: guest picks one |
| Walker | Arrives tomorrow |
| anything else | "Couldn't find" error |

- **Demo panel:** long-press the bottom-left corner for 2 seconds (or **Shift + D** on a keyboard). Jump to any screen,
  make payments or key cards fail, turn the idle timeout off, see all sample guests, open the **component gallery**.
- **Idle timeout:** after 60 seconds without a touch the kiosk asks "Are you still there?", then starts over.

## Test it

```
npx playwright install webkit   # first time only
npm test
```

Runs logic tests (journey paths, data, translations) and walkthroughs of the real app in WebKit (Safari's engine)
at iPad Air size.

## Build

`npm run build` creates a static site in `dist/` that can be hosted anywhere, or wrapped as a native app with
Capacitor later. `npm run preview` serves the build locally (also on the network, port 4173).

## Documentation

- `CLAUDE.md`: project briefing and rules
- `docs/architecture.md`: how it's put together, in plain language
- `docs/ipad.md`: iPad behaviour (keyboard, safe areas, touch, PWA)
- `docs/journeys.md`: the flow and every conditional rule
- `docs/screens.md`: status of every screen
- `docs/design-system.md`: tokens and components
- `docs/localization.md`: languages and translations
- `docs/decisions.md`: why things are the way they are
- `docs/roadmap.md`: phases
