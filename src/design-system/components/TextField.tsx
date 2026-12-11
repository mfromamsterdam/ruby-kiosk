import { useId, type Ref } from 'react'
import styles from './TextField.module.css'

interface TextFieldProps {
  label: string
  /** "(Optional)" or "(Disabled)" after the label. */
  labelSuffix?: string
  value: string
  onChange: (value: string) => void
  /** Placeholder text inside the box (white 50%). */
  hint?: string
  /** Small text under the box (neutral-500). Replaced by `error` when set. */
  helper?: string
  /** Error message: red underline + red text. */
  error?: string | null
  disabled?: boolean
  /** Keyboard hints for iPadOS. */
  autoComplete?: string
  autoCapitalize?: 'off' | 'words' | 'sentences' | 'characters'
  inputMode?: 'text' | 'email' | 'numeric' | 'tel'
  enterKeyHint?: 'search' | 'go' | 'next' | 'done' | 'send'
  /** Return key on the keyboard. */
  onSubmit?: () => void
  inputRef?: Ref<HTMLInputElement>
  testId?: string
}

/** Text input. Figma: Forms → Input fields. */
export function TextField({
  label,
  labelSuffix,
  value,
  onChange,
  hint,
  helper,
  error,
  disabled = false,
  autoComplete = 'off',
  autoCapitalize = 'words',
  inputMode = 'text',
  enterKeyHint = 'done',
  onSubmit,
  inputRef,
  testId,
}: TextFieldProps) {
  const id = useId()
  const message = error ?? helper
  const className = [styles.field, error ? styles.error : '', disabled ? styles.disabled : ''].join(' ')

  return (
    <div className={className}>
      <label className={styles.label} htmlFor={id}>
        <span>{label}</span>
        {labelSuffix && <span>{labelSuffix}</span>}
      </label>
      <div className={styles.box}>
        <input
          ref={inputRef}
          id={id}
          className={styles.input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onSubmit?.()
            }
          }}
          placeholder={hint}
          disabled={disabled}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          autoCorrect="off"
          spellCheck={false}
          inputMode={inputMode}
          enterKeyHint={enterKeyHint}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          data-testid={testId}
        />
      </div>
      {message && (
        <p id={`${id}-message`} className={styles.message} role={error ? 'alert' : undefined}>
          {message}
        </p>
      )}
    </div>
  )
}
