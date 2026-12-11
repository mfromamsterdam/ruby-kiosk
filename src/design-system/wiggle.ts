/**
 * The error wiggle: a field's box shakes once (the label and message stay still).
 *
 * It plays only when the guest taps Continue (or another "go on" button) while
 * fields have errors, and again on every such tap. Fields that show an error later
 * for another reason (e.g. one that appears when "A company" is chosen) don't wiggle.
 *
 * Fields mark themselves: the root carries `data-field` (and `data-invalid` while it
 * has an error), the part that moves carries `data-wiggle`. The movement itself is a
 * CSS animation (`.field-wiggle` in global.css), started by adding the class.
 */
const WIGGLE_CLASS = 'field-wiggle'

/** Wiggle every field with an error inside `root`. Call right after showing the errors. */
export function wiggleInvalidFields(root: ParentNode | null = document): void {
  if (!root || typeof window === 'undefined') return
  // Wait a frame, so errors that were just switched on are on screen.
  requestAnimationFrame(() => {
    for (const element of root.querySelectorAll<HTMLElement>('[data-field][data-invalid] [data-wiggle]')) {
      // Restart: take the class off, make the browser notice, put it back.
      element.classList.remove(WIGGLE_CLASS)
      void element.offsetWidth
      element.classList.add(WIGGLE_CLASS)
      element.addEventListener('animationend', () => element.classList.remove(WIGGLE_CLASS), { once: true })
    }
  })
}
