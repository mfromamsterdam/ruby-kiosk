import { useState } from 'react'
import { useIdle } from '../../app/idleStore'
import arrowPlace from '../../assets/images/room-key/arrow-place.svg'
import arrowTake from '../../assets/images/room-key/arrow-take.svg'
import tray from '../../assets/images/room-key/key-tray.webp'
import { TextLink } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { services } from '../../services'
import { simulateDelay } from '../../services/mocks/demoStore'
import { useSession } from '../../session/sessionStore'
import { HelpSheet } from '../shared/HelpSheet'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './RoomKeyScreen.module.css'

/**
 * Room key: take a card from the tray and place it on the encoder.
 * Figma: "04 Choose Guest" (9772:6742).
 *
 * Demo: the encoder is simulated, so tapping the illustration stands in for placing
 * the card (outcome set in the demo panel). While it encodes, a short status line shows.
 */
export function RoomKeyScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const reservation = useSession((s) => s.reservation)
  const keyCard = useSession((s) => s.keyCard)
  const setKeyCard = useSession((s) => s.setKeyCard)
  const setSuspended = useIdle((s) => s.setSuspended)
  const [isHelpOpen, setHelpOpen] = useState(false)

  const canEncode = keyCard.kind === 'notStarted' || keyCard.kind === 'failed'

  async function encode() {
    if (!reservation || !canEncode) return
    setSuspended(true)
    setKeyCard({ kind: 'encoding', progress: 0 })
    const result = await services.keyCards.encode(reservation.roomNumber, Math.min(reservation.guests, 2), (progress) =>
      setKeyCard({ kind: 'encoding', progress }),
    )
    setSuspended(false)
    if (result.kind === 'success') {
      setKeyCard({ kind: 'done', cards: result.cards })
      await simulateDelay(800) // let the guest see it worked
      advance()
    } else {
      setKeyCard({ kind: 'failed' })
    }
  }

  const status =
    keyCard.kind === 'encoding'
      ? t('roomKey.encoding')
      : keyCard.kind === 'done'
        ? t('roomKey.done')
        : keyCard.kind === 'failed'
          ? t('roomKey.failed')
          : null

  return (
    <ScreenScaffold testId="screen-room-key">
      <h1 className={styles.headline}>{t('roomKey.title')}</h1>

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
        <img src={tray} alt="" draggable={false} />
      </button>

      <span className={`${styles.badge} ${styles.badgeTake}`} aria-hidden="true">1</span>
      <p className={`${styles.step} ${styles.stepTake}`}>{t('roomKey.take')}</p>
      <span className={styles.arrowTake} aria-hidden="true">
        <span>
          <img src={arrowTake} alt="" draggable={false} />
        </span>
      </span>

      <span className={`${styles.badge} ${styles.badgePlace}`} aria-hidden="true">2</span>
      <p className={`${styles.step} ${styles.stepPlace}`}>{t('roomKey.place')}</p>
      <span className={styles.arrowPlace} aria-hidden="true">
        <span>
          <img src={arrowPlace} alt="" draggable={false} />
        </span>
      </span>

      {status && (
        <p className={styles.status} role="status" data-testid="room-key-status">
          {status}
        </p>
      )}

      <div className={styles.help}>
        <TextLink tone="muted" onPress={() => setHelpOpen(true)} testId="room-key-help">
          {t('help.link')}
        </TextLink>
      </div>

      <HelpSheet open={isHelpOpen} onClose={() => setHelpOpen(false)} />
    </ScreenScaffold>
  )
}
