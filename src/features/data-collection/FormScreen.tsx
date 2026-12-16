import { Children, Fragment, isValidElement, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { useCanvas } from '../../app/canvasStore'
import { Reveal, RevealHeadline, ScrollIndicator, Stepper } from '../../design-system/components'
import { wiggleInvalidFields } from '../../design-system/wiggle'
import { useT } from '../../i18n/useT'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './FormScreen.module.css'

interface FormScreenProps {
  title: string
  /** 0 = Billing, 1 = About you. */
  step: number
  children: ReactNode
  /** The main button. Sits 80 px below the form, or 50 px from the bottom of the screen when the form is short. */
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
 * Scrolling (Figma "Scroll up and down", 9767:2192) — only when the form doesn't fit:
 * - progressive blur under the top bar;
 * - once the stepper slides under the top bar, the progress line moves up and the
 *   current step's name appears there as a subtitle;
 * - a round arrow button while the main button is out of view; tapping it scrolls to the end.
 *
 * Keyboard care:
 * - The focused field (and an open dropdown list) is scrolled clear of the keyboard.
 * - Return jumps to the next field; on the last one it closes the keyboard.
 * - Tapping an empty spot closes the keyboard.
 */
export function FormScreen({ title, step, children, action, overlay, testId }: FormScreenProps) {
  const t = useT()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const stepperRef = useRef<HTMLDivElement>(null)
  const actionRef = useRef<HTMLDivElement>(null)
  const keyboardOverlap = useCanvas((s) => s.keyboardOverlap)
  const scroll = useScrollState(scrollerRef, pageRef, stepperRef, actionRef, keyboardOverlap)
  const steps = [t('data.steps.billing'), t('data.steps.aboutYou')]

  const scrollToEnd = useCallback(() => {
    const scroller = scrollerRef.current
    scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' })
  }, [])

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
    <ScreenScaffold
      testId={testId}
      topBar={{ blurred: scroll.canScroll, condensed: scroll.canScroll && scroll.condensed, subtitle: steps[step] }}
    >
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
        <div ref={pageRef} className={styles.page} style={{ paddingBottom: `calc(var(--inset-bottom) + ${keyboardOverlap}px)` }}>
          <RevealHeadline className={styles.headline}>{title}</RevealHeadline>
          <div ref={stepperRef} className={styles.stepper}>
            <Reveal>
              <Stepper steps={steps} current={step} />
            </Reveal>
          </div>
          {/* Each part of the form rises in on its own turn; a FieldGroup lets each of its fields
              take its own turn (Mark, 2026-12-16). */}
          <div className={styles.form}>
            {Children.toArray(children).map((child, i) =>
              isValidElement(child) && child.type === FieldGroup ? child : <Reveal key={i}>{child}</Reveal>,
            )}
          </div>
          <div className={styles.action}>
            <Reveal>
              <div ref={actionRef} className={styles.actionRow}>
                {action}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      <ScrollIndicator
        visible={scroll.canScroll && scroll.actionHidden}
        label={t('common.scrollDown')}
        onPress={scrollToEnd}
        className={styles.scrollIndicator}
        style={{ bottom: keyboardOverlap > 0 ? `calc(${keyboardOverlap}px + var(--scroll-indicator-bottom))` : undefined }}
        testId={`${testId}-scroll-indicator`}
      />
      {overlay}
    </ScreenScaffold>
  )
}

/**
 * After a failed Continue: every field with an error wiggles, and the page
 * scrolls so the first one sits just under the top bar. Waits a frame so the
 * error messages are drawn.
 */
export function revealFirstError(screenTestId: string) {
  requestAnimationFrame(() => {
    const scroller = document.querySelector<HTMLElement>(`[data-testid="${screenTestId}-scroller"]`)
    wiggleInvalidFields(scroller)
    const field = scroller?.querySelector('[role="alert"]')?.closest<HTMLElement>('[data-field]')
    if (!scroller || !field) return
    const { scale } = useCanvas.getState()
    const offset = (field.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale
    if (offset < REVEAL_TOP || offset > scroller.clientHeight - 200) {
      scroller.scrollTo({ top: scroller.scrollTop + offset - REVEAL_TOP - 40, behavior: 'smooth' })
    }
  })
}

/** Children as a flat list: fragments (`<>…</>`) are opened up, so each field is its own part. */
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child],
  )
}

/**
 * A stack of fields (or a title + control) whose parts each rise in on their own turn in the
 * screen's stagger reveal, instead of the whole stack as one block. Use it as a direct child of
 * FormScreen. Default look: the 30 px field stack (`.group`).
 */
export function FieldGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ?? styles.group}>
      {flatten(children).map((child, i) => (
        <Reveal key={i}>{child}</Reveal>
      ))}
    </div>
  )
}

/** "Main Guest", "Billing address"… */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className={styles.sectionTitle}>{children}</h2>
}

interface ScrollState {
  /** The page is taller than the screen. */
  canScroll: boolean
  /** The main button isn't fully in view (above the keyboard, if it's up). */
  actionHidden: boolean
  /** The stepper's middle has passed under the top bar. */
  condensed: boolean
}

/** Watches the scroller and works out what the top bar and the scroll indicator should do. */
function useScrollState(
  scrollerRef: RefObject<HTMLDivElement | null>,
  pageRef: RefObject<HTMLDivElement | null>,
  stepperRef: RefObject<HTMLDivElement | null>,
  actionRef: RefObject<HTMLDivElement | null>,
  keyboardOverlap: number,
): ScrollState {
  const [state, setState] = useState<ScrollState>({ canScroll: false, actionHidden: false, condensed: false })

  const measure = useCallback(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const { scale } = useCanvas.getState()
    const box = scroller.getBoundingClientRect()
    const canScroll = scroller.scrollHeight - scroller.clientHeight > 1

    const action = actionRef.current
    const visibleBottom = scroller.clientHeight - keyboardOverlap
    const actionHidden = action ? (action.getBoundingClientRect().bottom - box.top) / scale > visibleBottom + 1 : false

    const stepper = stepperRef.current
    const topBarHeight = parseFloat(getComputedStyle(scroller).getPropertyValue('--top-fade-height')) || 150
    const condensed = stepper
      ? (stepper.getBoundingClientRect().top + stepper.getBoundingClientRect().height / 2 - box.top) / scale < topBarHeight
      : false

    setState((previous) =>
      previous.canScroll === canScroll && previous.actionHidden === actionHidden && previous.condensed === condensed
        ? previous
        : { canScroll, actionHidden, condensed },
    )
  }, [scrollerRef, stepperRef, actionRef, keyboardOverlap])

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const page = pageRef.current
    if (!scroller || !page) return
    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    measure()
    scroller.addEventListener('scroll', schedule, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(scroller)
    observer.observe(page)
    void document.fonts?.ready.then(schedule)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', schedule)
      observer.disconnect()
    }
  }, [scrollerRef, pageRef, measure])

  return state
}
