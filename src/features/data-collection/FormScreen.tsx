import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useCanvas } from '../../app/canvasStore'
import { Stepper } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './FormScreen.module.css'

interface FormScreenProps {
  title: string
  /** 0 = Billing, 1 = About you. */
  step: number
  children: ReactNode
  /** The main button. Sits 100 px below the form, or at the bottom of the screen when the form is short. */
  action: ReactNode
  /** Extra layers over the screen (dialogs, the signature sheet). */
  overlay?: ReactNode
  testId: string
}

/** Space kept free under the top bar and above the keyboard when revealing a field. */
const REVEAL_TOP = 160
const REVEAL_MARGIN = 24
/** Height of an open dropdown list (5 rows + padding), kept in view too. */
const LIST_HEIGHT = 258

/**
 * The shared layout of the Data collection screens (Figma "01 — Main Guest · Billing",
 * "02 — … Personal Details"): headline, Billing / About you stepper, a form that
 * scrolls when it's taller than the screen, and the button at the end.
 *
 * Keyboard care:
 * - The focused field (and an open dropdown list) is scrolled clear of the keyboard.
 * - Return jumps to the next field; on the last one it closes the keyboard.
 * - Tapping an empty spot closes the keyboard.
 */
export function FormScreen({ title, step, children, action, overlay, testId }: FormScreenProps) {
  const t = useT()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const keyboardOverlap = useCanvas((s) => s.keyboardOverlap)

  // When the keyboard appears (it arrives after the focus), reveal the focused field again.
  useEffect(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement && scrollerRef.current?.contains(active)) reveal(active)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyboardOverlap])

  function reveal(element: HTMLElement) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const { scale, keyboardOverlap: overlap } = useCanvas.getState()
    const target = element.closest<HTMLElement>('[data-field]') ?? element
    const box = scroller.getBoundingClientRect()
    const rect = target.getBoundingClientRect()
    const top = (rect.top - box.top) / scale
    const bottom = (rect.bottom - box.top) / scale + (element.getAttribute('role') === 'combobox' ? LIST_HEIGHT : 0)
    const visibleBottom = scroller.clientHeight - overlap - REVEAL_MARGIN
    if (bottom > visibleBottom) scroller.scrollTo({ top: scroller.scrollTop + bottom - visibleBottom, behavior: 'smooth' })
    else if (top < REVEAL_TOP) scroller.scrollTo({ top: scroller.scrollTop - (REVEAL_TOP - top), behavior: 'smooth' })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return
    const inputs = Array.from(scrollerRef.current?.querySelectorAll<HTMLInputElement>('input:not(:disabled)') ?? [])
    const next = inputs[inputs.indexOf(event.target) + 1]
    if (next) next.focus()
    else event.target.blur()
  }

  return (
    <ScreenScaffold testId={testId}>
      <div
        ref={scrollerRef}
        className={`${styles.scroller} scrollable`}
        onFocus={(event) => {
          if (event.target instanceof HTMLElement && event.target.matches('input')) reveal(event.target)
        }}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          // A tap on empty space closes the keyboard.
          const target = event.target as HTMLElement
          if (!target.closest('input, button, [role="listbox"], [data-field]')) {
            const active = document.activeElement
            if (active instanceof HTMLElement) active.blur()
          }
        }}
        data-testid={`${testId}-scroller`}
      >
        <div className={styles.page} style={{ paddingBottom: `calc(var(--inset-bottom) + ${keyboardOverlap}px)` }}>
          <h1 className={styles.headline}>{title}</h1>
          <Stepper className={styles.stepper} steps={[t('data.steps.billing'), t('data.steps.aboutYou')]} current={step} />
          <div className={styles.form}>{children}</div>
          <div className={styles.action}>{action}</div>
        </div>
      </div>
      {overlay}
    </ScreenScaffold>
  )
}

/**
 * After a failed Continue: scroll so the first field with an error sits
 * just under the top bar. Waits a frame so the error messages are drawn.
 */
export function revealFirstError(screenTestId: string) {
  requestAnimationFrame(() => {
    const scroller = document.querySelector<HTMLElement>(`[data-testid="${screenTestId}-scroller"]`)
    const field = scroller?.querySelector('[role="alert"]')?.closest<HTMLElement>('[data-field]')
    if (!scroller || !field) return
    const { scale } = useCanvas.getState()
    const offset = (field.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale
    if (offset < REVEAL_TOP || offset > scroller.clientHeight - 200) {
      scroller.scrollTo({ top: scroller.scrollTop + offset - REVEAL_TOP - 40, behavior: 'smooth' })
    }
  })
}

/** "Main Guest", "Billing address"… */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className={styles.sectionTitle}>{children}</h2>
}
