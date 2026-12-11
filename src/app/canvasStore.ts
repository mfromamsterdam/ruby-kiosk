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

/** The largest shortfall (in pixels) treated as a quirk rather than a real window size. */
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
 * (black-translucent) reports a window about 32 pt (the status bar's height)
 * shorter than the screen, and doesn't draw position: fixed elements in that
 * bottom strip. The page layers are therefore not fixed (global.css), and here
 * we use the full screen size, so the 820 × 1180 canvas fills the iPad 1:1.
 * The same goes for the keyboard: on iOS 26 it shrinks the reported window, and
 * the canvas must not zoom out for it.
 *
 * In a browser window that is only a little too short (≤ 60 px), the canvas
 * keeps scale 1 and full width and just ends at the window's bottom edge,
 * instead of shrinking with black bars at the sides.
 */
export function canvasFit(): { width: number; height: number; scale: number; canvasHeight: number } {
  if (typeof window === 'undefined') return { width: CANVAS.width, height: CANVAS.height, scale: 1, canvasHeight: CANVAS.height }
  let width = window.innerWidth
  let height = window.innerHeight
  if (isStandalone()) {
    const isPortrait = height >= width
    const short = Math.min(screen.width, screen.height)
    const long = Math.max(screen.width, screen.height)
    width = Math.max(width, isPortrait ? short : long)
    // A home-screen app always covers the whole screen. Its reported window can be shorter
    // (the status-bar strip, or the keyboard on iOS 26), but the canvas must not shrink for that.
    height = Math.max(height, isPortrait ? long : short)
  }

  const widthScale = width / CANVAS.width
  const shortfall = CANVAS.height - height / widthScale
  if (shortfall > 0 && shortfall <= MAX_SHORTFALL) {
    return { width, height, scale: widthScale, canvasHeight: height / widthScale }
  }
  return { width, height, scale: Math.min(widthScale, height / CANVAS.height), canvasHeight: CANVAS.height }
}

/** The last canvas fit measured without the keyboard up. */
let settledFit: ReturnType<typeof canvasFit> | null = null

function isTyping(): boolean {
  const active = document.activeElement
  return active instanceof HTMLElement && (active.matches('input, textarea') || active.isContentEditable)
}

/**
 * While the guest is typing, a smaller window is the keyboard, not a new
 * screen size: keep the canvas exactly as it was (the keyboard is handled
 * through keyboardOverlap). A different width is a real change and is let through.
 */
function keepFitWhileTyping(fit: ReturnType<typeof canvasFit>): ReturnType<typeof canvasFit> {
  if (settledFit && isTyping() && fit.width === settledFit.width && fit.height < settledFit.height) return settledFit
  settledFit = fit
  return fit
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
    const fit = keepFitWhileTyping(canvasFit())
    const { width, height, scale, canvasHeight } = fit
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
  const snapBack = () => {
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0)
  }
  window.visualViewport?.addEventListener('scroll', () => {
    snapBack()
    measure()
  })
  // The page is taller than the window iPadOS reports (see canvasFit), so it could scroll that last bit.
  window.addEventListener('scroll', snapBack, { passive: true })
}
