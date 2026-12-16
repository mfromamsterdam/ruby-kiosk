import { motion, type Transition } from 'motion/react'
import { useRef, useState } from 'react'
import bellDisco from '../../assets/images/intro/bell-disco.webp'
import bellPlunger from '../../assets/images/intro/bell-plunger.webp'
import rubyLogo from '../../assets/images/intro/ruby-logo.svg'
import { Flag, IconButton, RevealHeadline } from '../../design-system/components'
import { useLanguage } from '../../i18n/languageStore'
import { NATIVE_NAMES, quickPicks } from '../../i18n/languages'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import styles from './IntroScreen.module.css'

/** Figma motion: the plunger dips 50 px and springs back, every 3 seconds. */
const BELL_LOOP_Y = [0, 50, 0, 0]
const BELL_LOOP: Transition = { duration: 3, times: [0, 0.0463, 0.2006, 1], ease: 'linear', repeat: Infinity }

/** One press when the guest taps, then the check-in starts. */
const BELL_PRESS_SECONDS = 0.6
const BELL_PRESS: Transition = { duration: BELL_PRESS_SECONDS, times: [0, 0.23, 1], ease: 'easeOut' }

/**
 * "Ring to check in": the attract screen.
 * Tap anywhere → the bell rings once → Find booking.
 * Flags switch language without starting; "+" opens all languages.
 */
export function IntroScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const { language, select, openSheet } = useLanguage()
  const [isRinging, setRinging] = useState(false)
  const isStarting = useRef(false)

  function ring() {
    if (isStarting.current) return
    isStarting.current = true
    setRinging(true)
    window.setTimeout(advance, BELL_PRESS_SECONDS * 1000)
  }

  return (
    <section className={styles.screen} data-testid="screen-intro">
      <button type="button" className={styles.startArea} onClick={ring} aria-label={t('intro.hint')} data-testid="intro-start" />

      <div className={styles.decor}>
        {/* Mark's animated disco bell (GIF → animated WebP, 25 fps loop), cut off above the stem:
            the bell's own knob is the separate plunger below, which still presses. */}
        <img className={styles.bell} src={bellDisco} alt="" draggable={false} />
        <div className={styles.logo}>
          <img src={rubyLogo} alt="" draggable={false} />
        </div>
        {/* Only the title staggers in here; the bell and flags are there straight away (Mark, 2026-12-15). */}
        <RevealHeadline className={styles.title}>{t('intro.title')}</RevealHeadline>

        <motion.div className={styles.plunger} animate={isRinging ? { y: [0, 50, 0] } : { y: 0 }} transition={BELL_PRESS}>
          <motion.div animate={isRinging ? { y: 0 } : { y: BELL_LOOP_Y }} transition={isRinging ? { duration: 0 } : BELL_LOOP}>
            <img src={bellPlunger} alt="" draggable={false} />
            <span className={styles.press} aria-hidden="true">
              {t('intro.press')}
            </span>
          </motion.div>
        </motion.div>
      </div>

      <div className={styles.languages}>
        {quickPicks(language).map((option) => (
          <button
            key={option}
            type="button"
            className={styles.flagButton}
            onClick={() => select(option)}
            aria-label={NATIVE_NAMES[option]}
            aria-pressed={option === language}
            data-testid={`intro-language-${option}`}
          >
            <Flag language={option} selected={option === language} />
          </button>
        ))}
        <span className={styles.more}>
          <IconButton icon="plus" label={t('language.other')} onPress={openSheet} testId="intro-language-more" />
        </span>
      </div>
    </section>
  )
}
