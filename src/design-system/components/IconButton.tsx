import type { JSX } from 'react'
import styles from './IconButton.module.css'
import { BackIcon, CloseIcon, PlusIcon } from './icons'

export type IconName = 'back' | 'close' | 'plus'
export type IconTone = 'dark' | 'darkSubtle' | 'light'

const ICONS: Record<IconName, () => JSX.Element> = {
  back: BackIcon,
  close: CloseIcon,
  plus: PlusIcon,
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
}

/** Round 50 × 50 icon button. */
export function IconButton({ icon, tone = 'dark', label, onPress, testId, className }: IconButtonProps) {
  const Icon = ICONS[icon]
  return (
    <button
      type="button"
      className={`${styles.circle} ${styles[tone]} ${className ?? ''}`}
      aria-label={label}
      onClick={onPress}
      data-testid={testId}
    >
      <Icon />
    </button>
  )
}
