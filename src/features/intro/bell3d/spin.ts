import type { BellSettings } from './settings'

const turn = Math.PI * 2

/**
 * How the bell turns under a finger; shared by both bell versions.
 * - Nobody touching: it turns slowly (idle spin).
 * - Finger down: it holds still. Drag sideways: it turns with the finger.
 * - Let go while moving: it keeps spinning, then settles back to the idle spin.
 * - A short tap without moving: onTap (ring).
 */
export class SpinControl {
  /** Current angle in radians. */
  angle: number
  /** Turns per second. */
  private velocity = 0
  private drag: { id: number; lastX: number; lastT: number; startX: number; startY: number; startT: number; moved: boolean } | null =
    null
  private samples: Array<{ dx: number; dt: number }> = []
  private element: HTMLElement | null = null

  onTap: () => void = () => undefined

  /**
   * @param settings current tuning (read every frame, so sliders apply at once)
   * @param pixelScale screen pixels per canvas pixel
   * @param radius how many canvas px of drag turn the bell by one radian (the dome's radius)
   */
  constructor(
    private settings: () => BellSettings,
    private pixelScale: () => number,
    private radius: number,
    startAngle = 0,
  ) {
    this.angle = startAngle
    this.velocity = settings().idleSpin / 60
  }

  get isDragging() {
    return this.drag !== null
  }

  attach(element: HTMLElement) {
    this.element = element
    element.addEventListener('pointerdown', this.onDown)
    element.addEventListener('pointermove', this.onMove)
    element.addEventListener('pointerup', this.onUp)
    element.addEventListener('pointercancel', this.onUp)
  }

  detach() {
    const element = this.element
    if (!element) return
    element.removeEventListener('pointerdown', this.onDown)
    element.removeEventListener('pointermove', this.onMove)
    element.removeEventListener('pointerup', this.onUp)
    element.removeEventListener('pointercancel', this.onUp)
    this.element = null
  }

  /** Advance by dt seconds. */
  update(dt: number) {
    if (this.drag) return
    const settings = this.settings()
    const idle = settings.idleSpin / 60
    const ease = 1 - Math.exp(-dt / Math.max(0.1, settings.settle / 3))
    this.velocity += (idle - this.velocity) * ease
    this.angle += this.velocity * dt * turn
  }

  private onDown = (event: PointerEvent) => {
    if (this.drag || !this.element) return
    this.element.setPointerCapture(event.pointerId)
    const t = performance.now()
    this.drag = { id: event.pointerId, lastX: event.clientX, lastT: t, startX: event.clientX, startY: event.clientY, startT: t, moved: false }
    this.samples = []
    this.velocity = 0 // a finger on the bell holds it still
  }

  private onMove = (event: PointerEvent) => {
    const drag = this.drag
    if (!drag || drag.id !== event.pointerId) return
    const scale = this.pixelScale()
    const dx = (event.clientX - drag.lastX) / scale
    const t = performance.now()
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) / scale > 8) drag.moved = true
    // Dragging across the front of the dome turns it like a globe: one radius ≈ one radian.
    this.angle += (dx / this.radius) * Math.max(0.3, this.settings().flick * 0.7)
    this.samples.push({ dx, dt: Math.max(1, t - drag.lastT) })
    if (this.samples.length > 5) this.samples.shift()
    drag.lastX = event.clientX
    drag.lastT = t
  }

  private onUp = (event: PointerEvent) => {
    const drag = this.drag
    if (!drag || drag.id !== event.pointerId) return
    this.drag = null
    const settings = this.settings()
    if (!drag.moved && performance.now() - drag.startT < 400) {
      this.velocity = settings.idleSpin / 60
      this.onTap()
      return
    }
    // Let go while still moving: keep spinning at that speed, times the flick strength.
    const recent = this.samples.slice(-3)
    if (recent.length === 0 || performance.now() - drag.lastT > 80) {
      this.velocity = 0
      return
    }
    const dx = recent.reduce((sum, s) => sum + s.dx, 0)
    const dt = recent.reduce((sum, s) => sum + s.dt, 0) / 1000
    const radiansPerSecond = (dx / this.radius / dt) * settings.flick
    this.velocity = Math.min(3, Math.max(-3, radiansPerSecond / turn))
  }
}
