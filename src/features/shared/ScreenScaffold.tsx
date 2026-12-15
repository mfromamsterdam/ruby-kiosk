import { motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { IconButton, Reveal, RevealGroup } from '../../design-system/components'
import { useLanguage } from '../../i18n/languageStore'
import { shortCode } from '../../i18n/languages'
import { useT } from '../../i18n/useT'
import { useCanGoBack, useJourney } from '../../journey/journeyStore'
import { journeyProgress, topBarItems, topBarProgress, type Step } from '../../journey/steps'
import styles from './ScreenScaffold.module.css'

/** Easing from the Figma prototype "Scroll up and down". */
const EASE_PROTOTYPE = [0.568, 0.013, 0.459, 1.003] as const

/** How the top bar reacts to a scrolling screen. Figma: "Scroll up and down" (9767:2192). */
export interface TopBarScrollState {
  /** Progressive blur behind the bar: only while the screen can scroll. */
  blurred: boolean
  /** The stepper has scrolled under the bar: progress line moves up, subtitle fades in. */
  condensed: boolean
  /** Short subtitle, e.g. the current step ("Billing"). */
  subtitle?: string
}

interface ScreenScaffoldProps {
  children?: ReactNode
  /** Bottom buttons, centred. */
  footer?: ReactNode
  /** Distance of the footer from the canvas bottom (Figma: 50; more when the keyboard is up). */
  footerBottom?: number
  /** Scrolling screens (data collection) pass their scroll state to the top bar. */
  topBar?: TopBarScrollState
  /** Seconds before the first part comes in; earlier when parts sit above the headline. */
  revealDelay?: number
  testId?: string
}

/**
 * The shared layout of a kiosk screen, like a Figma screen template:
 * full-canvas content, a floating top bar (controls depend on the step)
 * and a centred bottom button row. The content and buttons stagger in
 * (see design-system/components/Reveal); the top bar is there straight away.
 */
export function ScreenScaffold({ children, footer, footerBottom = 50, topBar, revealDelay, testId }: ScreenScaffoldProps) {
  return (
    <section className={styles.screen} data-testid={testId}>
      <RevealGroup delay={revealDelay}>
        {children}
        {footer && (
          <Reveal className={styles.footer} style={{ bottom: footerBottom }}>
            {footer}
          </Reveal>
        )}
      </RevealGroup>
      <TopBar scroll={topBar} />
    </section>
  )
}

/** Back, language and close. Figma: top of "01. Find booking", "Nav bar" and "Scroll up and down". */
function TopBar({ scroll }: { scroll?: TopBarScrollState }) {
  const t = useT()
  const step = useJourney((s) => s.currentStep)
  const goBack = useJourney((s) => s.goBack)
  const startOver = useJourney((s) => s.startOver)
  const canGoBack = useCanGoBack()
  const language = useLanguage((s) => s.language)
  const openMenu = useLanguage((s) => s.openMenu)
  const items = topBarItems(step)
  const progress = topBarProgress(step)
  const shownProgress = useProgressFill(step, progress)

  if (items.length === 0) return null

  const condensed = scroll?.condensed ?? false
  // Prototype: up with ease-in-out, back down with its custom curve; 400 ms both ways.
  const transition = { duration: 0.4, ease: condensed ? 'easeInOut' : EASE_PROTOTYPE } as const

  return (
    <div className={styles.topBar} data-testid="top-bar" data-condensed={condensed}>
      {scroll?.blurred && <ProgressiveBlur />}
      <div className={styles.topFade} />

      {progress !== null && (
        // Level with the buttons (y 74); condensed: 24 px higher.
        <motion.div
          className={styles.progress}
          role="progressbar"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          initial={false}
          animate={{ y: condensed ? -24 : 0 }}
          transition={transition}
        >
          <span className={styles.progressFill} style={{ flexGrow: shownProgress }} />
          <span className={styles.progressTrack} style={{ flexGrow: 1 - shownProgress }} />
        </motion.div>
      )}
      {scroll?.subtitle && (
        // Figma: y 102 → 72 while fading in.
        <motion.p
          className={styles.subtitle}
          initial={false}
          animate={{ y: condensed ? -30 : 0, opacity: condensed ? 1 : 0 }}
          transition={transition}
          aria-hidden={!condensed}
          data-testid="top-bar-subtitle"
        >
          {scroll.subtitle}
        </motion.p>
      )}

      {items.includes('back') && (
        <IconButton
          icon="back"
          label={t('common.back')}
          onPress={goBack}
          className={canGoBack ? undefined : styles.hidden}
          testId="top-bar-back"
        />
      )}
      <span className={styles.spacer} />
      {items.includes('language') && (
        <button
          type="button"
          className={styles.languageSwitch}
          onClick={openMenu}
          aria-label={t('language.title')}
          data-testid="top-bar-language"
        >
          {shortCode(language)}
        </button>
      )}
      {items.includes('close') && (
        <IconButton
          icon="close"
          tone={step === 'bookingDetails' ? 'darkSubtle' : 'dark'}
          label={t('common.close')}
          onPress={startOver}
          testId="top-bar-close"
        />
      )}
    </div>
  )
}

/**
 * Progressive blur: stacked blur layers, each masked to a band, so the blur
 * fades from strong at the top edge to nothing at the bottom of the top bar.
 */
function ProgressiveBlur() {
  return (
    <div className={styles.blur} aria-hidden="true" data-testid="top-bar-blur">
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

/** Where the progress line stood on the previous screen, so the next one can fill up from there. */
let lastProgress = 0

/**
 * The progress line starts where the previous screen left it and then fills up
 * (or shrinks, going back) to this screen's value, so the guest sees the step they made.
 */
function useProgressFill(step: Step, progress: number | null): number {
  const target = progress ?? journeyProgress(step)
  const [shown, setShown] = useState(lastProgress)
  useEffect(() => {
    lastProgress = target
    const frame = requestAnimationFrame(() => setShown(target))
    return () => cancelAnimationFrame(frame)
  }, [target])
  return shown
}
