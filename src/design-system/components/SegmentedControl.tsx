import styles from './SegmentedControl.module.css'

interface SegmentedControlProps<T extends string> {
  /** Read out as the group's name, e.g. "The invoice is for". */
  label: string
  options: ReadonlyArray<{ value: T; label: string }>
  /** null = nothing chosen yet. */
  value: T | null
  onChange: (value: T) => void
  error?: string | null
  className?: string
  testId?: string
}

/**
 * Pick one of a few options, side by side. Figma: "The invoice is for"
 * (Myself / A company). Grey outline; the chosen option fills red.
 */
export function SegmentedControl<T extends string>({ label, options, value, onChange, error, className, testId }: SegmentedControlProps<T>) {
  return (
    <div className={`${styles.wrapper} ${className ?? ''}`} data-field data-invalid={error ? '' : undefined}>
      <div className={`${styles.control} ${error ? styles.error : ''}`} role="radiogroup" aria-label={label} data-testid={testId} data-wiggle>
        {options.map((option) => {
          const isSelected = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`${styles.option} ${isSelected ? styles.selected : ''}`}
              onClick={() => onChange(option.value)}
              data-testid={testId ? `${testId}-${option.value}` : undefined}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {error && (
        <p className={styles.message} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
