import styles from './TextLink.module.css'

interface TextLinkProps {
  children: string
  onPress: () => void
  /** `md` = 20 px (Green option, Room key), `sm` = 18 px (Payment). */
  size?: 'md' | 'sm'
  /** `light` = white, `muted` = grey (Room key). */
  tone?: 'light' | 'muted'
  testId?: string
  className?: string
}

/**
 * Text button with a 2 px underline in the text colour.
 * Figma: "Buttons [NEW]" text variant ("Keep daily room cleaning", "I need help").
 */
export function TextLink({ children, onPress, size = 'md', tone = 'light', testId, className }: TextLinkProps) {
  return (
    <button
      type="button"
      className={`${styles.link} ${styles[size]} ${styles[tone]} ${className ?? ''}`}
      onClick={onPress}
      data-testid={testId}
    >
      <span>{children}</span>
      <span className={styles.underline} aria-hidden="true" />
    </button>
  )
}
