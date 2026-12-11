import { motion, type Transition } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useCanvas } from '../../../app/canvasStore'
import bellBase from '../../../assets/images/intro/bell-base.webp'
import bellPlunger from '../../../assets/images/intro/bell-plunger.webp'
import intro from '../IntroScreen.module.css'
import type { BellSettings } from './settings'
import { SpinControl } from './spin'
import styles from './HybridBell.module.css'
import { TileSpinner } from './TileSpinner'

/** Size of the bell image on the canvas (as on the Intro: 782 × 601 at x 20, y 486). */
const BASE_SIZE = { width: 782, height: 601 }
/** The dome's radius on the canvas, for how far a drag turns it. */
const DOME_RADIUS = 236

/** Figma motion: the plunger dips and springs back every 3 seconds. */
const LOOP: Transition = { duration: 3, times: [0, 0.0463, 0.2006, 1], ease: 'linear', repeat: Infinity }
const PRESS: Transition = { duration: 0.6, times: [0, 0.23, 1], ease: 'easeOut' }

interface HybridBellProps {
  settings: BellSettings
  /** The guest tapped the bell (a spin or hold doesn't count). */
  onTap: () => void
  /** Text on the button ("PRESS"). */
  label: string
  /** True while one ring plays (button down + shiver). */
  ringing: boolean
}

/**
 * The Intro bell exactly as illustrated, with only the disco tiles turning.
 * The brass, the ring, the base and the button stay the original artwork; the
 * button keeps its Figma dip. Drag to spin, hold to stop, flick, tap to ring.
 */
export function HybridBell({ settings, onTap, label, ringing }: HybridBellProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const touchRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const onTapRef = useRef(onTap)
  onTapRef.current = onTap
  const spinnerRef = useRef<TileSpinner | null>(null)
  const scale = useCanvas((s) => s.scale)

  useEffect(() => {
    const canvas = canvasRef.current
    const touch = touchRef.current
    if (!canvas || !touch) return
    const pixelScale = () => useCanvas.getState().scale
    const spinner = new TileSpinner(canvas, BASE_SIZE, pixelScale)
    spinner.onReady = () => canvas.setAttribute('data-ready', 'true')
    const spin = new SpinControl(() => settingsRef.current, pixelScale, DOME_RADIUS)
    spin.onTap = () => onTapRef.current()
    spin.attach(touch)
    spinnerRef.current = spinner

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      spin.update(dt)
      spinner.render(spin.angle)
      frame = requestAnimationFrame(tick)
    }
    const onVisibility = () => {
      cancelAnimationFrame(frame)
      if (!document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    frame = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibility)
      spin.detach()
      spinner.dispose()
      spinnerRef.current = null
    }
  }, [])

  useEffect(() => spinnerRef.current?.resize(), [scale])

  const loop = settings.attractLoop >= 1

  return (
    <motion.div
      className={styles.bell}
      animate={ringing ? { rotate: [0, -0.8, 0.6, -0.4, 0.2, 0] } : { rotate: 0 }}
      transition={{ duration: 0.9, delay: 0.12, ease: 'easeOut' }}
      data-testid="bell-hybrid"
    >
      {/* The drawing as it is; the tiles layer lies exactly on top of its dome. */}
      <img className={intro.bellBase} src={bellBase} alt="" draggable={false} />
      <canvas ref={canvasRef} className={`${intro.bellBase} ${styles.tiles}`} aria-hidden="true" data-testid="bell-hybrid-canvas" />

      <motion.div className={intro.plunger} animate={ringing ? { y: [0, 50, 0] } : { y: 0 }} transition={PRESS}>
        <motion.div
          animate={ringing || !loop ? { y: 0 } : { y: [0, 50, 0, 0] }}
          transition={ringing || !loop ? { duration: 0 } : LOOP}
        >
          <img src={bellPlunger} alt="" draggable={false} />
          <span className={intro.press} aria-hidden="true">
            {label}
          </span>
        </motion.div>
      </motion.div>

      {/* Where a finger can spin or tap the bell. */}
      <div ref={touchRef} className={styles.touch} data-testid="bell-hybrid-touch" />
    </motion.div>
  )
}
