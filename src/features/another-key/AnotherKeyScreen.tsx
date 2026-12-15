import slot from '../../assets/images/room-key/key-slot.svg'
import { Button, Reveal, RevealHeadline } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { useSession } from '../../session/sessionStore'
import { KeyCard } from '../room-key/KeyCard'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './AnotherKeyScreen.module.css'

/**
 * "Need another room key?" after the first card is done. Figma 9830:12220.
 * The new card lies on the table with its number blurred (privacy), over a dashed
 * spot for a second card. Yes = the encoder once more; no = on to the key screen.
 */
export function AnotherKeyScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const reservation = useSession((s) => s.reservation)
  const setWantsAnotherKey = useSession((s) => s.setWantsAnotherKey)

  function answer(wants: boolean) {
    setWantsAnotherKey(wants)
    advance()
  }

  return (
    <ScreenScaffold
      testId="screen-another-key"
      footer={
        <>
          <Button variant="secondary" onPress={() => answer(true)} testId="another-key-yes">
            {t('anotherKey.yes')}
          </Button>
          <Button onPress={() => answer(false)} testId="another-key-no">
            {t('anotherKey.no')}
          </Button>
        </>
      }
    >
      <RevealHeadline className={styles.headline}>{t('anotherKey.title')}</RevealHeadline>

      {/* Card and dashed spot come in as one piece: fading them separately let the spot show through the card. */}
      <Reveal className={styles.cards}>
        <span className={styles.slot} aria-hidden="true">
          <img src={slot} alt="" draggable={false} />
        </span>
        <span className={styles.card}>
          <KeyCard room={reservation?.roomNumber ?? ''} pose="tilted" blurred testId="another-key-card" />
        </span>
      </Reveal>
    </ScreenScaffold>
  )
}
