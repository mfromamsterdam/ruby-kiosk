import { useState } from 'react'
import styles from './Button.module.css'

interface ButtonProps {
  children: string
  /**
   * - primary: yellow tape (main call to action)
   * - secondary: outlined, white text (on dark screens)
   * - secondaryLight: outlined, black text (on light dialogs)
   */
  variant?: 'primary' | 'secondary' | 'secondaryLight'
  disabled?: boolean
  onPress: () => void
  testId?: string
}

/**
 * The main text button. Figma: "Buttons [NEW]".
 *
 * Pressed state (Figma 9823:11828): a simple colour change while a finger is on it.
 * Yellow tape turns darker yellow; outlined buttons get a lighter outline on dark
 * screens and a darker one on paper. Tracked with pointer events rather than CSS
 * :active, because iPad Safari only shows :active reliably with extra tricks.
 */
export function Button({ children, variant = 'primary', disabled = false, onPress, testId }: ButtonProps) {
  const [isPressed, setPressed] = useState(false)
  const release = () => setPressed(false)

  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled}
      onClick={onPress}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      data-pressed={isPressed && !disabled ? '' : undefined}
      data-testid={testId}
    >
      <span className={`${styles.edge} ${styles.edgeLeft}`} aria-hidden="true" />
      <span className={styles.label}>{children}</span>
      <span className={`${styles.edge} ${styles.edgeRight}`} aria-hidden="true" />
    </button>
  )
}
