import { AnimatePresence, motion } from 'motion/react'
import { useId, useMemo, useRef, useState } from 'react'
import { filterOptions, type Option } from '../../i18n/countries'
import { ChevronIcon } from './icons'
import field from './TextField.module.css'
import styles from './ComboBox.module.css'

/** Seconds the list takes to fade out (Motion needs a number; the fade-in is --list-fade-in). */
const LIST_FADE_OUT = 0.12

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
          <span className={styles.chevron} aria-hidden="true">
            <ChevronIcon />
          </span>
        </div>

        {/* Fades in (CSS, see .list) and quickly out; while fading out it can't be tapped. */}
        <AnimatePresence>
          {isOpen && (
            <motion.ul
              exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: LIST_FADE_OUT, ease: 'easeIn' } }}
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
