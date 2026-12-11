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
 * Pressed state: to be designed (the letter roll was tried and parked on 2026-12-11).
 */
export function Button({ children, variant = 'primary', disabled = false, onPress, testId }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled}
      onClick={onPress}
      data-testid={testId}
    >
      <span className={`${styles.edge} ${styles.edgeLeft}`} aria-hidden="true" />
      <span className={styles.label}>{children}</span>
      <span className={`${styles.edge} ${styles.edgeRight}`} aria-hidden="true" />
    </button>
  )
}
