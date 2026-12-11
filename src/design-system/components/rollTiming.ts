/**
 * Timing of the button "loading roll" (Figma loader, Loader_1.mp4):
 * each letter rolls up once, left to right.
 */
export const ROLL = {
  /** Seconds one letter takes to roll. */
  letterDuration: 0.3,
  /** Seconds between neighbouring letters starting. */
  maxStagger: 0.05,
  /** The whole roll never spreads over more than this, however long the label. */
  maxSpread: 0.45,
} as const

export function rollStagger(letterCount: number): number {
  if (letterCount <= 1) return 0
  return Math.min(ROLL.maxStagger, ROLL.maxSpread / (letterCount - 1))
}

/** Total seconds of one roll for a label, so a button can wait for it to finish. */
export function rollDuration(text: string): number {
  const count = Array.from(text).length
  return ROLL.letterDuration + rollStagger(count) * Math.max(count - 1, 0)
}
