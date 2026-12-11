import { useRef, useState } from 'react'
import styles from './Button.module.css'
import { RollingText } from './RollingText'
import { rollDuration } from './rollTiming'

interface ButtonProps {
  /** The label (a plain string, so the letters can roll). */
  children: string
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  /** Runs after the press animation has finished. */
  onPress: () => void
  testId?: string
}

/**
 * The main text button. Figma: "Buttons [NEW]".
 *
 * Pressed state: the label plays the loading roll once, then `onPress` runs.
 * Taps during the roll are ignored, so a double tap can't fire twice.
 */
export function Button({ children, variant = 'primary', disabled = false, onPress, testId }: ButtonProps) {
  const [rollCount, setRollCount] = useState(0)
  const isBusy = useRef(false)

  function press() {
    if (isBusy.current) return
    isBusy.current = true
    setRollCount((count) => count + 1)
    window.setTimeout(() => {
      isBusy.current = false
      onPress()
    }, rollDuration(children) * 1000)
  }

  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled}
      onClick={press}
      aria-label={children}
      data-testid={testId}
    >
      <span className={`${styles.edge} ${styles.edgeLeft}`} aria-hidden="true" />
      <span className={styles.label}>
        <RollingText text={children} trigger={rollCount} />
      </span>
      <span className={`${styles.edge} ${styles.edgeRight}`} aria-hidden="true" />
    </button>
  )
}
