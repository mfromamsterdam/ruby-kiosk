import { useRef } from 'react'
import styles from './FlipCounter.module.css'

/**
 * A split-flap number card (Figma: "Still with us?", 9800:11260). When the value changes,
 * the top half of the old number falls forward around the hinge and the bottom half of
 * the new number lands, with a small bounce.
 */
export function FlipCounter({ value, testId }: { value: number; testId?: string }) {
  const previous = useRef(value)
  const shown = useRef(value)
  if (shown.current !== value) {
    previous.current = shown.current
    shown.current = value
  }
  const prev = previous.current
  const flipping = prev !== value

  return (
    <div className={styles.wrap} role="timer" aria-label={String(value)} data-testid={testId}>
      <div className={styles.backing} />
      <div className={styles.card}>
        <Half part="top" digits={value} />
        <Half part="bottom" digits={flipping ? prev : value} />
        {flipping && (
          // A new key per value restarts the flip animation every second.
          <span key={value} className={styles.flip}>
            <Half part="top" digits={prev} extra={styles.fall} />
            <Half part="bottom" digits={value} extra={styles.land} />
          </span>
        )}
        <div className={styles.hinge} />
      </div>
    </div>
  )
}

function Half({ part, digits, extra = '' }: { part: 'top' | 'bottom'; digits: number; extra?: string }) {
  return (
    <div className={`${styles.half} ${styles[part]} ${extra}`} aria-hidden="true">
      <span className={styles.digits}>{digits}</span>
    </div>
  )
}
