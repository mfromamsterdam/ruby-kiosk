import { CheckIcon } from './icons'
import styles from './Stepper.module.css'

interface StepperProps {
  /** Step names, e.g. Billing, About you. */
  steps: readonly string[]
  /** Index of the step the guest is on. */
  current: number
  className?: string
}

/**
 * Where the guest is within a part of the flow. Figma: Billing / About you.
 * Done: red with ✓ · Current: red with its number · Upcoming: red ring with a dot.
 * A red line joins steps that are done.
 */
export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol className={`${styles.stepper} ${className ?? ''}`} aria-label={steps.join(', ')}>
      {steps.map((name, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'upcoming'
        return (
          <li key={name} className={`${styles.step} ${styles[state]}`} aria-current={state === 'current' ? 'step' : undefined}>
            {index > 0 && <span className={`${styles.line} ${index <= current ? styles.lineDone : ''}`} aria-hidden="true" />}
            <span className={styles.dot} aria-hidden="true">
              {state === 'done' && <CheckIcon />}
              {state === 'current' && index + 1}
            </span>
            <span className={styles.label}>{name}</span>
          </li>
        )
      })}
    </ol>
  )
}
