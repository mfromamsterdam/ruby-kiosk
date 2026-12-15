import { useState } from 'react'
import { useIdle } from '../../app/idleStore'
import arrowPlace from '../../assets/images/room-key/arrow-place.svg'
import arrowTake from '../../assets/images/room-key/arrow-take.svg'
import tray from '../../assets/images/room-key/key-tray.webp'
import { Reveal, RevealHeadline, TextLink } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { services } from '../../services'
import { useSession } from '../../session/sessionStore'
import { HelpSheet } from '../shared/HelpSheet'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './RoomKeyScreen.module.css'

/**
 * Room key: take a card from the tray and place it on the encoder.
 * Figma: "04 Choose Guest" (9772:6742). One card per round; the second round
 * (after "I need another key") is titled "You know the drill by now" (9845:12887).
 *
 * Demo: the encoder is simulated, so tapping the illustration stands in for placing
 * the card. No loading or failure states yet (happy flow first): once the card is
 * done, the check-in moves on.
 */
export function RoomKeyScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const reservation = useSession((s) => s.reservation)
  const keyCard = useSession((s) => s.keyCard)
  const setKeyCard = useSession((s) => s.setKeyCard)
  const keysMade = useSession((s) => s.keysMade)
  const addKeyMade = useSession((s) => s.addKeyMade)
  // Second round = a card was made before this one (the count already includes this card once it's done).
  const isSecondRound = keysMade - (keyCard.kind === 'done' ? 1 : 0) > 0
  const setSuspended = useIdle((s) => s.setSuspended)
  const [isHelpOpen, setHelpOpen] = useState(false)

  const canEncode = keyCard.kind === 'notStarted' || keyCard.kind === 'failed'

  async function encode() {
    if (!reservation || !canEncode) return
    setSuspended(true)
    setKeyCard({ kind: 'encoding', progress: 0 })
    const result = await services.keyCards.encode(reservation.roomNumber, 1, (progress) =>
      setKeyCard({ kind: 'encoding', progress }),
    )
    setSuspended(false)
    if (result.kind === 'success') {
      setKeyCard({ kind: 'done', cards: result.cards })
      addKeyMade()
      advance()
    } else {
      // Failure states follow later; for now the guest can simply place the card again.
      setKeyCard({ kind: 'failed' })
    }
  }

  return (
    <ScreenScaffold testId="screen-room-key">
      <RevealHeadline className={styles.headline}>{t(isSecondRound ? 'roomKey.titleAgain' : 'roomKey.title')}</RevealHeadline>

      {/* The tray is the demo "card placed on the encoder". */}
      <button
        type="button"
        className={styles.tray}
        onClick={() => void encode()}
        disabled={!canEncode}
        aria-label={t('roomKey.place')}
        data-testid="room-key-encode"
        data-state={keyCard.kind}
      >
        <Reveal as="span" className={styles.trayArt}>
          <img src={tray} alt="" draggable={false} />
        </Reveal>
      </button>

      <Reveal as="span" className={`${styles.badge} ${styles.badgeTake}`} aria-hidden="true">1</Reveal>
      <Reveal as="p" className={`${styles.step} ${styles.stepTake}`}>{t('roomKey.take')}</Reveal>
      <Reveal as="span" className={styles.arrowTake} aria-hidden="true">
        <span>
          <img src={arrowTake} alt="" draggable={false} />
        </span>
      </Reveal>

      <Reveal as="span" className={`${styles.badge} ${styles.badgePlace}`} aria-hidden="true">2</Reveal>
      <Reveal as="p" className={`${styles.step} ${styles.stepPlace}`}>{t('roomKey.place')}</Reveal>
      <Reveal as="span" className={styles.arrowPlace} aria-hidden="true">
        <span>
          <img src={arrowPlace} alt="" draggable={false} />
        </span>
      </Reveal>

      <Reveal className={styles.help}>
        <TextLink tone="muted" onPress={() => setHelpOpen(true)} testId="room-key-help">
          {t('help.link')}
        </TextLink>
      </Reveal>

      <HelpSheet open={isHelpOpen} onClose={() => setHelpOpen(false)} />
    </ScreenScaffold>
  )
}
