import { create } from 'zustand'
import { CANVAS } from './kioskConfig'

interface CanvasState {
  /** How much the 820 × 1180 canvas is scaled to fit the window (1 on the iPad Air). */
  scale: number
  /** The canvas height actually shown, in canvas pixels (1180, or a little less on iPad home-screen apps). */
  height: number
  /** Canvas pixels covered by the on-screen keyboard (0 when closed). */
  keyboardOverlap: number
  measure: () => void
}

/**
 * The largest shortfall (in canvas pixels) we absorb by making the canvas
 * shorter instead of scaling it down. Covers the iPad home-screen quirk below.
 */
const MAX_SHORTFALL = 60

function isStandalone(): boolean {
  return (
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches === true
  )
}

/**
 * The window size, and how the canvas fits in it.
 *
 * iPadOS quirk: a home-screen app that draws behind the status bar
 * (black-translucent) reports a window about 32 pt shorter than the screen,
 * and it really doesn't draw the page in that bottom strip (it only fills it
 * with the page background). Scaling the canvas down to fit gave black side
 * bars; drawing it full height cut off whatever sat at the bottom.
 * So when the window is only a little short, the canvas keeps scale 1 and
 * full width, and just ends where the window ends. Everything placed from the
 * top keeps its Figma position; bottom buttons sit 50 px above the real edge.
 */
export function canvasFit(): { width: number; height: number; scale: number; canvasHeight: number } {
  if (typeof window === 'undefined') return { width: CANVAS.width, height: CANVAS.height, scale: 1, canvasHeight: CANVAS.height }
  let width = window.innerWidth
  const height = window.innerHeight
  if (isStandalone()) {
    const isPortrait = height >= width
    width = Math.max(width, isPortrait ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height))
  }

  const widthScale = width / CANVAS.width
  const shortfall = CANVAS.height - height / widthScale
  if (shortfall > 0 && shortfall <= MAX_SHORTFALL) {
    return { width, height, scale: widthScale, canvasHeight: height / widthScale }
  }
  return { width, height, scale: Math.min(widthScale, height / CANVAS.height), canvasHeight: CANVAS.height }
}

/**
 * Canvas geometry, shared so screens can react to the keyboard.
 * iPadOS doesn't resize the page when the keyboard opens; it only shrinks
 * the "visual viewport". We read that and convert it to canvas pixels.
 */
export const useCanvas = create<CanvasState>()((set) => ({
  scale: 1,
  height: CANVAS.height,
  keyboardOverlap: 0,
  measure: () => {
    const { width, height, scale, canvasHeight } = canvasFit()
    // Sizes the page (html, body, #root, canvas viewport) and the canvas itself.
    const root = document.documentElement.style
    root.setProperty('--app-width', `${width}px`)
    root.setProperty('--app-height', `${height}px`)
    root.setProperty('--canvas-height', `${canvasHeight}px`)

    const viewport = window.visualViewport
    let keyboardOverlap = 0
    if (viewport) {
      const keyboardTop = viewport.offsetTop + viewport.height
      const canvasBottom = height / 2 + (canvasHeight * scale) / 2
      keyboardOverlap = Math.max(0, canvasBottom - keyboardTop) / scale
      // Ignore tiny differences (toolbars, rounding).
      if (keyboardOverlap < 40) keyboardOverlap = 0
    }
    set({ scale, height: canvasHeight, keyboardOverlap })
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
