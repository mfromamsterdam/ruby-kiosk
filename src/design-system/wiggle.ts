/**
 * The error wiggle: a field's box shakes once (the label and message stay still).
 *
 * It plays only when the guest taps Continue (or another "go on" button) while
 * fields have errors, and again on every such tap. Fields that show an error later
 * for another reason (e.g. one that appears when "A company" is chosen) don't wiggle.
 *
 * Fields mark themselves: the root carries `data-field` (and `data-invalid` while it
 * has an error), the part that moves carries `data-wiggle`.
 */
const KEYFRAMES: Keyframe[] = [
  { transform: 'translateX(0)' },
  { transform: 'translateX(-6px)', offset: 0.2 },
  { transform: 'translateX(6px)', offset: 0.4 },
  { transform: 'translateX(-4px)', offset: 0.6 },
  { transform: 'translateX(3px)', offset: 0.8 },
  { transform: 'translateX(0)' },
]

/** Wiggle every field with an error inside `root`. Call right after showing the errors. */
export function wiggleInvalidFields(root: ParentNode | null = document): void {
  if (!root || typeof window === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  // Wait a frame, so errors that were just switched on are on screen.
  requestAnimationFrame(() => {
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--duration-wiggle')) || 320
    for (const element of root.querySelectorAll<HTMLElement>('[data-field][data-invalid] [data-wiggle]')) {
      element.animate(KEYFRAMES, { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    }
  })
}
