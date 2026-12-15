import { useEffect, useRef, type ReactNode } from 'react'
import styles from './Float.module.css'

/**
 * Floating in space, as on the screensaver: layered slow sine waves, out of phase per
 * object, so the movement never visibly repeats. About ±30 px drift, ±4° sway and a light
 * breathing scale (±2 %). Returns a CSS transform for a moment in time (seconds).
 * `amount` scales all of it: 1 = screensaver, 0.5 = half the distance, sway and breathing.
 */
export function floatTransform(seconds: number, phase: number, amount = 1): string {
  const s = seconds
  const p = phase
  const a = amount
  const x = (Math.sin(s * 0.42 + p) * 20 + Math.sin(s * 0.17 + p * 1.9) * 10) * a
  const y = (Math.cos(s * 0.36 + p * 1.3) * 22 + Math.sin(s * 0.13 + p * 0.7) * 10) * a
  const r = (Math.sin(s * 0.29 + p * 1.7) * 3 + Math.sin(s * 0.11 + p) * 1.2) * a
  const k = 1 + Math.sin(s * 0.21 + p * 0.5) * 0.02 * a
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${k.toFixed(4)})`
}

/** Gives each object its own rhythm: pass 0, 1, 2… for neighbouring objects. */
function phaseFor(index: number): number {
  return index * 2.37 + 0.6
}

/**
 * Makes its content float gently (same motion as the screensaver illustrations).
 * Fills its parent; put it inside the element that has the position and size.
 */
interface FloatProps {
  children: ReactNode
  /** Gives neighbouring objects their own rhythm: 0, 1, 2… */
  index?: number
  /** How much it floats: 1 = like the screensaver (default), 0.5 = half as far. */
  amount?: number
}

export function Float({ children, index = 0, amount = 1 }: FloatProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const phase = phaseFor(index)
    // Start mid-movement, not from rest, so it doesn't look like it "switches on".
    const t0 = performance.now() - index * 7000
    let frame = 0
    const step = (now: number) => {
      element.style.transform = floatTransform((now - t0) / 1000, phase, amount)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [index, amount])

  return (
    <span ref={ref} className={styles.float}>
      {children}
    </span>
  )
}
