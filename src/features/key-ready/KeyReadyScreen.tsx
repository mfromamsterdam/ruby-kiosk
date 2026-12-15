import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import boxEdge from '../../assets/images/key-ready/box-edge.svg'
import iconBreakfast from '../../assets/images/key-ready/icon-breakfast.svg'
import iconExplore from '../../assets/images/key-ready/icon-explore.svg'
import iconRoom from '../../assets/images/key-ready/icon-room.svg'
import paw from '../../assets/images/key-ready/paw.webp'
import qr from '../../assets/images/key-ready/qr.webp'
import { Button, Reveal, RevealGroup, RevealHeadline } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { MAX_KEY_CARDS, useSession } from '../../session/sessionStore'
import { KeyCard } from '../room-key/KeyCard'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './KeyReadyScreen.module.css'

/*
 * The last screen: "Your key is ready" (Figma 9790:11020; two cards: "Your keys are ready",
 * 9845:12780), turning into "Your stay, in your pocket" (9790:10742).
 *
 * The little film (Mark, 2026-12-15):
 *  1. push     the cat's paw pushes the key card up into view and holds it there (2.5 s)
 *  2. release  the paw drops away, the title rises out behind its mask, and the card
 *              glides up to its place at the top
 *  3. done     the rest staggers in like on every screen: "Your stay, in your pocket",
 *              the QR box, the email line and "Finalize check-in"
 * Finalize ends the check-in and goes back to the bell (not the screensaver).
 */

/** Seconds and pixels of the film (Motion needs them as numbers). */
const FILM = {
  enterFrom: 980, // px below its place: the card starts just under the screen
  pushDelay: 0.2,
  push: 1.2,
  hold: 2.5, // the paw holds the card up (Mark: "about 2.5 seconds")
  pawAway: 1200, // px the paw drops: fully off the screen
  pawDrop: 0.9,
  glideDelay: 0.15, // the card waits a moment for the paw to let go
  glide: 1.1,
  cardLift: -180, // px: from Figma top 220.5 (held up) to 40.5 (final)
  restAfter: 0.5, // the rest starts while the card is still gliding
  // Easing: expo out for the push (quick, then settling), ease-in for the drop, smooth in-out for the glide.
  easePush: [0.16, 1, 0.3, 1] as const,
  easeDrop: [0.5, 0, 0.75, 0] as const,
  easeGlide: [0.65, 0, 0.35, 1] as const,
}

const RELEASE_AT = FILM.pushDelay + FILM.push + FILM.hold
const REST_AT = RELEASE_AT + FILM.restAfter

type Phase = 'push' | 'release' | 'done'

export function KeyReadyScreen() {
  const t = useT()
  const startOver = useJourney((s) => s.startOver)
  const reservation = useSession((s) => s.reservation)
  const keysMade = useSession((s) => s.keysMade)
  const [phase, setPhase] = useState<Phase>('push')

  useEffect(() => {
    const release = setTimeout(() => setPhase('release'), RELEASE_AT * 1000)
    const rest = setTimeout(() => setPhase('done'), REST_AT * 1000)
    return () => {
      clearTimeout(release)
      clearTimeout(rest)
    }
  }, [])

  const pushed = { y: 0, transition: { duration: FILM.push, ease: FILM.easePush, delay: FILM.pushDelay } }

  return (
    <ScreenScaffold testId="screen-end">
      <motion.div
        className={styles.card}
        initial={{ y: FILM.enterFrom }}
        animate={
          phase === 'push'
            ? pushed
            : { y: FILM.cardLift, transition: { duration: FILM.glide, ease: FILM.easeGlide, delay: FILM.glideDelay } }
        }
        data-phase={phase}
        data-testid="key-ready-card"
      >
        <KeyCard room={reservation?.roomNumber ?? ''} pose="held" />
      </motion.div>

      <motion.div
        className={styles.paw}
        initial={{ y: FILM.enterFrom }}
        animate={phase === 'push' ? pushed : { y: FILM.pawAway, transition: { duration: FILM.pawDrop, ease: FILM.easeDrop } }}
        aria-hidden="true"
      >
        <img src={paw} alt="" draggable={false} />
      </motion.div>

      <RevealHeadline className={styles.headline} leaving={phase !== 'push'} testId="key-ready-title">
        {t(keysMade >= MAX_KEY_CARDS ? 'keyReady.titlePlural' : 'keyReady.title')}
      </RevealHeadline>

      {phase === 'done' && (
        <RevealGroup delay={0.05}>
          <Reveal as="h2" className={styles.pocket}>
            {t('keyReady.pocket')}
          </Reveal>

          <Reveal className={styles.box}>
            <span className={`${styles.edge} ${styles.edgeLeft}`} aria-hidden="true">
              <img src={boxEdge} alt="" draggable={false} />
            </span>
            <span className={`${styles.edge} ${styles.edgeRight}`} aria-hidden="true">
              <img src={boxEdge} alt="" draggable={false} />
            </span>
            <img className={styles.qr} src={qr} alt={t('keyReady.qr')} draggable={false} data-testid="key-ready-qr" />
          </Reveal>

          <Reveal className={`${styles.row} ${styles.rowRoom}`}>
            <img src={iconRoom} alt="" draggable={false} />
            <span>{t('keyReady.roomDetails')}</span>
          </Reveal>
          <Reveal className={`${styles.row} ${styles.rowBreakfast}`}>
            <img src={iconBreakfast} alt="" draggable={false} />
            <span>{t('keyReady.breakfast')}</span>
          </Reveal>
          <Reveal className={`${styles.row} ${styles.rowExplore}`}>
            <img src={iconExplore} alt="" draggable={false} />
            <span>{t('keyReady.explore')}</span>
          </Reveal>

          <Reveal as="p" className={styles.emailed}>
            {t('keyReady.emailed')}
          </Reveal>

          <Reveal className={styles.footer}>
            <Button onPress={startOver} testId="key-ready-finalize">
              {t('keyReady.finalize')}
            </Button>
          </Reveal>
        </RevealGroup>
      )}
    </ScreenScaffold>
  )
}
