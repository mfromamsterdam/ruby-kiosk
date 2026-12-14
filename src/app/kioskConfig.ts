/** Kiosk-wide behaviour settings in one place (milliseconds). */
export const KIOSK_CONFIG = {
  /** No touch for this long → "Still with us?" (or, on the bell screen, quietly back to the screensaver) */
  idleTimeout: 60_000,
  /** The countdown on the warning: 15 … 0, then the screensaver. */
  idleWarningDuration: 15_000,
  /** The End screen returns to the screensaver after this long. */
  endScreenDuration: 10_000,
} as const

/** The design canvas: iPad Air 11" in portrait, in CSS pixels. Every screen is designed at this size. */
export const CANVAS = { width: 820, height: 1180 } as const
