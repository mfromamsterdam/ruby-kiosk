import type { JSX } from 'react'
import styles from './IconButton.module.css'
import { BackIcon, CloseIcon, PlusIcon, ResetIcon, ThicknessIcon } from './icons'

export type IconName = 'back' | 'close' | 'plus' | 'reset' | 'thickness'
export type IconTone = 'dark' | 'darkSubtle' | 'light' | 'pad'

const ICONS: Record<IconName, () => JSX.Element> = {
  back: BackIcon,
  close: CloseIcon,
  plus: PlusIcon,
  reset: ResetIcon,
  thickness: ThicknessIcon,
}

/** The round icon on its own (also used inside other controls, e.g. "Other" in the language menu). */
export function CircleIcon({ icon, tone = 'dark' }: { icon: IconName; tone?: IconTone }) {
  const Icon = ICONS[icon]
  return (
    <span className={`${styles.circle} ${styles[tone]}`}>
      <Icon />
    </span>
  )
}

interface IconButtonProps {
  icon: IconName
  tone?: IconTone
  label: string
  onPress: () => void
  testId?: string
  className?: string
  /** For toggles, e.g. the thickness menu button. */
  expanded?: boolean
}

/** Round 50 × 50 icon button. Tones: dark (top bar), darkSubtle, light (on paper), pad (on the signature pad). */
export function IconButton({ icon, tone = 'dark', label, onPress, testId, className, expanded }: IconButtonProps) {
  const Icon = ICONS[icon]
  return (
    <button
      type="button"
      className={`${styles.circle} ${styles[tone]} ${className ?? ''}`}
      aria-label={label}
      aria-expanded={expanded}
      onClick={onPress}
      data-testid={testId}
    >
      <Icon />
    </button>
  )
}
