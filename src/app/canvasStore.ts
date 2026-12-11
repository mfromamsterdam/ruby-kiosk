import { create } from 'zustand'
import { CANVAS } from './kioskConfig'

interface CanvasState {
  /** How much the 820 × 1180 canvas is scaled to fit the window (1 on the iPad Air). */
  scale: number
  /** Canvas pixels covered by the on-screen keyboard (0 when closed). */
  keyboardOverlap: number
  measure: () => void
}

function currentScale(): number {
  if (typeof window === 'undefined') return 1
  return Math.min(window.innerWidth / CANVAS.width, window.innerHeight / CANVAS.height)
}

/**
 * Canvas geometry, shared so screens can react to the keyboard.
 * iPadOS doesn't resize the page when the keyboard opens; it only shrinks
 * the "visual viewport". We read that and convert it to canvas pixels.
 */
export const useCanvas = create<CanvasState>()((set) => ({
  scale: currentScale(),
  keyboardOverlap: 0,
  measure: () => {
    const scale = currentScale()
    const viewport = window.visualViewport
    let keyboardOverlap = 0
    if (viewport) {
      const keyboardTop = viewport.offsetTop + viewport.height
      const canvasBottom = window.innerHeight / 2 + (CANVAS.height * scale) / 2
      keyboardOverlap = Math.max(0, canvasBottom - keyboardTop) / scale
      // Ignore tiny differences (toolbars, rounding).
      if (keyboardOverlap < 40) keyboardOverlap = 0
    }
    set({ scale, keyboardOverlap })
  },
}))

/** Start measuring. Called once at launch. */
export function installCanvasMeasuring(): void {
  const { measure } = useCanvas.getState()
  measure()
  window.addEventListener('resize', measure)
  window.addEventListener('orientationchange', measure)
  window.visualViewport?.addEventListener('resize', measure)
  // iPadOS sometimes scrolls the whole page to reveal a focused field.
  // The kiosk never scrolls as a page, so put it straight back.
  window.visualViewport?.addEventListener('scroll', () => {
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0)
    measure()
  })
}
