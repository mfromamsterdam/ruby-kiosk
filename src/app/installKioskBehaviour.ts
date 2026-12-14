/**
 * Make Safari behave like a kiosk app: no pinch zoom, no double-tap zoom,
 * no long-press menus. Called once at launch.
 */
export function installKioskBehaviour(): void {
  const block = (event: Event) => event.preventDefault()

  // Pinch zoom (Safari's proprietary gesture events).
  document.addEventListener('gesturestart', block)
  document.addEventListener('gesturechange', block)

  // Two-finger moves.
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) event.preventDefault()
    },
    { passive: false },
  )

  // Long-press / right-click menus.
  document.addEventListener('contextmenu', block)

  // Double-tap zoom.
  document.addEventListener('dblclick', block)

  // iPad Safari only shows CSS :active (pressed states) when the page listens for touches.
  document.addEventListener('touchstart', () => undefined, { passive: true })
}
