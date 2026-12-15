import { AnimatePresence, motion } from 'motion/react'
import { useId, useMemo, useRef, useState } from 'react'
import { filterOptions, type Option } from '../../i18n/countries'
import { ChevronIcon } from './icons'
import field from './TextField.module.css'
import styles from './ComboBox.module.css'

/**
 * The list only fades (no slide), slowly and evenly so you see it happen; an ease-out curve
 * reached almost full opacity in the first few frames and felt instant (Mark, 2026-12-15).
 * Seconds; Motion needs numbers.
 */
const LIST_MOTION = {
  fadeIn: 0.45,
  fadeOut: 0.25,
  ease: [0.45, 0, 0.55, 1] as const, // = --ease-in-out
}

interface ComboBoxProps {
  label: string
  options: readonly Option[]
  /** The chosen option's value ('' = nothing chosen). */
  value: string
  onChange: (value: string) => void
  /** Placeholder, e.g. "Select country". */
  hint?: string
  error?: string | null
  /** Text shown when typing matches nothing. */
  noResults: string
  className?: string
  testId?: string
}

/**
 * A dropdown you can type in to narrow the list. Figma: Forms → Dropdown.
 *
 * - Tap the field: the keyboard opens and the full list drops down.
 * - Type: the list narrows ("ned" → Netherlands).
 * - Tap a row, or press return for the first match.
 * - Tap elsewhere: an exact match is chosen, otherwise the old choice stays.
 */
export function ComboBox({ label, options, value, onChange, hint, error, noResults, className, testId }: ComboBoxProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  /** Set when a row was just chosen, so closing doesn't second-guess it. */
  const justChose = useRef(false)
  /** The chevron was tapped to close the list: its click must not open it again. */
  const closedByChevron = useRef(false)

  const selected = options.find((option) => option.value === value) ?? null
  const matches = useMemo(() => filterOptions(options, query), [options, query])

  function open() {
    setQuery('')
    setIsOpen(true)
  }

  function choose(option: Option) {
    justChose.current = true
    onChange(option.value)
    setIsOpen(false)
    setQuery('')
  }

  function close() {
    if (justChose.current) {
      justChose.current = false
      setIsOpen(false)
      setQuery('')
      return
    }
    // Typed a full name but didn't tap it? Take it.
    const exact = query ? matches.find((m) => m.label.toLowerCase() === query.trim().toLowerCase()) : undefined
    if (exact) onChange(exact.value)
    else if (query && matches.length === 1 && matches[0]) onChange(matches[0].value)
    setIsOpen(false)
    setQuery('')
  }

  const className_ = [field.field, error ? field.error : '', isOpen ? styles.open : '', className ?? ''].join(' ')
  const message = error

  return (
    <div className={className_} data-field data-invalid={error ? '' : undefined}>
      <label className={field.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.anchor}>
        <div className={`${field.box} ${styles.box}`} data-wiggle onClick={() => inputRef.current?.focus()}>
          <input
            ref={inputRef}
            id={id}
            className={field.input}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-invalid={error ? true : undefined}
            value={isOpen ? query : (selected?.label ?? '')}
            placeholder={isOpen ? (selected?.label ?? hint) : hint}
            onFocus={open}
            onBlur={close}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                const first = matches[0]
                if (isOpen && first) choose(first)
              }
              if (event.key === 'Escape') inputRef.current?.blur()
            }}
            autoComplete="off"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            data-testid={testId}
          />
          {/* Tapping the arrow while the list is open closes it, like tapping outside the field. */}
          <span
            className={styles.chevron}
            aria-hidden="true"
            onPointerDown={(event) => {
              if (!isOpen) return
              event.preventDefault()
              closedByChevron.current = true
              inputRef.current?.blur()
            }}
            onClick={(event) => {
              if (!closedByChevron.current) return
              event.stopPropagation()
              closedByChevron.current = false
            }}
          >
            <ChevronIcon />
          </span>
        </div>

        {/* Fades in and out (LIST_MOTION); while fading out it can't be tapped. */}
        <AnimatePresence>
          {isOpen && (
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: LIST_MOTION.fadeIn, ease: LIST_MOTION.ease } }}
              exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: LIST_MOTION.fadeOut, ease: LIST_MOTION.ease } }}
              id={`${id}-list`}
              role="listbox"
              aria-label={label}
              className={`${styles.list} scrollable`}
              // Keep the keyboard open while the guest scrolls or taps the list.
              onPointerDown={(event) => event.preventDefault()}
              onMouseDown={(event) => event.preventDefault()}
              data-testid={testId ? `${testId}-list` : undefined}
            >
              {matches.length === 0 && <li className={styles.empty}>{noResults}</li>}
              {matches.map((option) => {
                const isSelected = option.value === value
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    className={[styles.row, isSelected ? styles.selected : '', value && !isSelected ? styles.muted : ''].join(' ')}
                    onClick={() => {
                      choose(option)
                      inputRef.current?.blur() // closes the keyboard
                    }}
                  >
                    {option.label}
                  </li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      {message && (
        <p className={field.errorMessage} role="alert">
          {message}
        </p>
      )}
    </div>
  )
}
