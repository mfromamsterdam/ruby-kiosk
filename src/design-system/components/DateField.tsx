import { useId, useRef, type KeyboardEvent } from 'react'
import type { DateParts } from '../../models/guest'
import field from './TextField.module.css'
import styles from './DateField.module.css'

type Part = keyof DateParts

const ORDER: readonly Part[] = ['day', 'month', 'year']
const MAX_LENGTH: Record<Part, number> = { day: 2, month: 2, year: 4 }

interface DateFieldProps {
  label: string
  value: DateParts
  onChange: (value: DateParts) => void
  /** Placeholders per part, e.g. DD / MM / YYYY (JJJJ in German). */
  placeholders: Record<Part, string>
  error?: string | null
  className?: string
  testId?: string
}

/**
 * Date typed straight into the "DD / MM / YYYY" placeholder.
 *
 * - Day and month hop on after two digits, or right away when the first
 *   digit can't start a two-digit number (4 → 04 and on to the month).
 * - "/", "." or space also hop on; backspace in an empty part goes back.
 * - Pasting or autofilling "12/04/1973" fills all three.
 * - Tapping the field puts the cursor in the first part that's not done.
 */
export function DateField({ label, value, onChange, placeholders, error, className, testId }: DateFieldProps) {
  const id = useId()
  const refs = {
    day: useRef<HTMLInputElement>(null),
    month: useRef<HTMLInputElement>(null),
    year: useRef<HTMLInputElement>(null),
  }

  const focus = (part: Part | undefined) => {
    if (!part) {
      refs.year.current?.blur()
      return
    }
    const input = refs[part].current
    if (!input) return
    input.focus()
    const end = input.value.length
    input.setSelectionRange(end, end)
  }

  const nextPart = (part: Part) => ORDER[ORDER.indexOf(part) + 1]
  const previousPart = (part: Part) => ORDER[ORDER.indexOf(part) - 1]

  function handleInput(part: Part, raw: string) {
    // A whole date pasted or autofilled into one part.
    const full = raw.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/)
    if (full) {
      onChange({ day: full[1]!.padStart(2, '0'), month: full[2]!.padStart(2, '0'), year: full[3]! })
      focus(undefined)
      return
    }

    const hop = /[/.\-\s]$/.test(raw)
    let digits = raw.replace(/\D/g, '').slice(0, MAX_LENGTH[part])
    let done = digits.length === MAX_LENGTH[part]

    // A first digit that can't begin a valid day (4–9) or month (2–9): pad and move on.
    if (digits.length === 1 && ((part === 'day' && Number(digits) > 3) || (part === 'month' && Number(digits) > 1))) {
      digits = `0${digits}`
      done = true
    }
    if (hop && digits.length === 1 && part !== 'year') {
      digits = `0${digits}`
      done = true
    }

    const next = { ...value, [part]: digits }
    onChange(next)
    if (done && part !== 'year') focus(nextPart(part))
    // Year complete and the rest filled in: close the keyboard so Continue is in view.
    if (done && part === 'year' && next.day && next.month) focus(undefined)
  }

  function handleKeyDown(part: Part, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && value[part] === '' && part !== 'day') {
      event.preventDefault()
      const previous = previousPart(part)
      if (!previous) return
      onChange({ ...value, [previous]: value[previous].slice(0, -1) })
      focus(previous)
    }
    if (event.key === 'Enter' && part !== 'year') {
      // Return moves through the parts before leaving the field.
      event.preventDefault()
      event.stopPropagation()
      focus(nextPart(part))
    }
  }

  function focusFirstOpen() {
    const open = ORDER.find((part) => value[part].length < MAX_LENGTH[part]) ?? 'year'
    focus(open)
  }

  const classNames = [field.field, error ? field.error : '', className ?? ''].join(' ')

  return (
    <div className={classNames} role="group" aria-labelledby={`${id}-label`} data-field data-invalid={error ? '' : undefined}>
      <span id={`${id}-label`} className={field.label}>
        {label}
      </span>
      <div
        className={`${field.box} ${styles.box}`}
        data-wiggle
        onMouseDown={(event) => {
          // Don't let a tap beside the parts take focus away…
          if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
        }}
        onClick={(event) => {
          // …it goes to the first part that's not filled in. (Done on the tap itself,
          // because iPadOS only opens the keyboard for focus that happens during a tap.)
          if (!(event.target instanceof HTMLInputElement)) focusFirstOpen()
        }}
        data-testid={testId}
      >
        {ORDER.map((part, index) => (
          <span key={part} className={styles.partGroup}>
            {index > 0 && (
              <span className={value[ORDER[index - 1]!] ? styles.slash : styles.slashHint} aria-hidden="true">
                {' / '}
              </span>
            )}
            <span className={styles.part}>
              {/* Invisible copy that gives the input exactly the width of its text or placeholder. */}
              <span className={styles.sizer} aria-hidden="true">
                {value[part] || placeholders[part]}
              </span>
              <input
                ref={refs[part]}
                className={`${field.input} ${styles.input}`}
                value={value[part]}
                size={1}
                placeholder={placeholders[part]}
                onChange={(event) => handleInput(part, event.target.value)}
                onKeyDown={(event) => handleKeyDown(part, event)}
                onFocus={(event) => {
                  const end = event.target.value.length
                  event.target.setSelectionRange(end, end)
                }}
                inputMode="numeric"
                enterKeyHint="next"
                autoComplete="off"
                autoCorrect="off"
                aria-label={`${label}: ${placeholders[part]}`}
                aria-invalid={error ? true : undefined}
                data-testid={testId ? `${testId}-${part}` : undefined}
              />
            </span>
          </span>
        ))}
      </div>
      {error && (
        <p className={field.errorMessage} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
