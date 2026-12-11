import { useEffect } from 'react'
import { KIOSK_CONFIG } from '../../app/kioskConfig'
import { Button, PlaceholderNote } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './Placeholder.module.css'

/*
 * Stand-ins for screens whose designs follow in later phases. They already
 * use the real journey, session and simulated hardware, so the whole flow
 * can be clicked through. Developer-only labels are not translated.
 */

export function EndScreen() {
  const t = useT()
  const restart = useJourney((s) => s.restart)
  const reservation = useSession((s) => s.reservation)

  useEffect(() => {
    const timer = window.setTimeout(restart, KIOSK_CONFIG.endScreenDuration)
    return () => window.clearTimeout(timer)
  }, [restart])

  return (
    <ScreenScaffold testId="screen-end" footer={<Button onPress={restart} testId="end-done">{t('common.done')}</Button>}>
      <div className={styles.content}>
        <PlaceholderNote>design in Phase 6</PlaceholderNote>
        <h1 className={styles.heading}>{t('end.title', { name: reservation?.bookerFirstName ?? '' })}</h1>
        {reservation && <p className={styles.accent}>{t('roomKey.room', { room: reservation.roomNumber })}</p>}
      </div>
    </ScreenScaffold>
  )
}
