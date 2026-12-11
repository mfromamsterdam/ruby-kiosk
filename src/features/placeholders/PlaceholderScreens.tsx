import { useEffect } from 'react'
import { KIOSK_CONFIG } from '../../app/kioskConfig'
import { useIdle } from '../../app/idleStore'
import { Button, PlaceholderNote } from '../../design-system/components'
import { useLocale, useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { formatMoney } from '../../models/money'
import { services } from '../../services'
import { simulateDelay } from '../../services/mocks/demoStore'
import { amountDueCents, isPaymentRequired, useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './Placeholder.module.css'

/*
 * Stand-ins for screens whose designs follow in later phases. They already
 * use the real journey, session and simulated hardware, so the whole flow
 * can be clicked through. Developer-only labels are not translated.
 */

export function DataCollectionScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  return (
    <ScreenScaffold testId="screen-data-collection" footer={<Button onPress={advance} testId="data-continue">{t('common.continue')}</Button>}>
      <div className={styles.content}>
        <PlaceholderNote>forms in Phase 3</PlaceholderNote>
        <h1 className={styles.heading}>{t('dataCollection.title')}</h1>
      </div>
    </ScreenScaffold>
  )
}

export function GreenOptionScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const setGreenOption = useSession((s) => s.setGreenOption)
  const choose = (skipCleaning: boolean) => {
    setGreenOption(skipCleaning)
    advance()
  }
  return (
    <ScreenScaffold
      testId="screen-green-option"
      footer={
        <>
          <Button onPress={() => choose(true)} testId="green-yes">{t('greenOption.yes')}</Button>
          <Button variant="secondary" onPress={() => choose(false)} testId="green-no">{t('greenOption.no')}</Button>
        </>
      }
    >
      <div className={styles.content}>
        <PlaceholderNote>design in Phase 4</PlaceholderNote>
        <h1 className={styles.heading}>{t('greenOption.title')}</h1>
      </div>
    </ScreenScaffold>
  )
}

export function PaymentOverviewScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const session = useSession()
  const due = formatMoney(amountDueCents(session), locale)
  const label = isPaymentRequired(session) ? t('paymentOverview.pay', { amount: due }) : t('common.continue')
  return (
    <ScreenScaffold testId="screen-payment-overview" footer={<Button onPress={advance} testId="overview-continue">{label}</Button>}>
      <div className={styles.content}>
        <PlaceholderNote>design in Phase 4</PlaceholderNote>
        <h1 className={styles.heading}>{t('paymentOverview.title')}</h1>
        {isPaymentRequired(session) ? (
          <>
            <p className={styles.body}>{t('paymentOverview.total')}</p>
            <p className={styles.amount}>{due}</p>
          </>
        ) : (
          <p className={styles.title}>{t('paymentOverview.nothingDue')}</p>
        )}
      </div>
    </ScreenScaffold>
  )
}

export function PaymentScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const session = useSession()
  const setSuspended = useIdle((s) => s.setSuspended)
  const { payment, setPayment } = session

  async function pay() {
    setSuspended(true)
    setPayment({ kind: 'processing' })
    const result = await services.payments.charge(amountDueCents(useSession.getState()))
    setSuspended(false)
    if (result.kind === 'approved') {
      setPayment({ kind: 'paid', transactionId: result.transactionId })
      await simulateDelay(1200) // let the guest see the confirmation
      advance()
    } else {
      setPayment({ kind: result.kind })
    }
  }

  const canPay = payment.kind !== 'processing' && payment.kind !== 'paid'
  return (
    <ScreenScaffold
      testId="screen-payment"
      footer={
        canPay && (
          <Button onPress={() => void pay()} testId="payment-simulate">
            {payment.kind === 'notStarted' ? 'Simulate card tap' : t('common.retry')}
          </Button>
        )
      }
    >
      <div className={styles.content}>
        <PlaceholderNote>design in Phase 5</PlaceholderNote>
        <h1 className={styles.heading}>{t('payment.title')}</h1>
        <p className={styles.amount}>{formatMoney(amountDueCents(session), locale)}</p>
        {payment.kind === 'processing' && <p className={styles.body}>{t('payment.processing')}</p>}
        {payment.kind === 'paid' && <p className={styles.accent}>{t('payment.approved')}</p>}
        {payment.kind === 'declined' && <p className={styles.accent}>{t('payment.declined')}</p>}
        {payment.kind === 'cancelled' && <p className={styles.body}>{t('payment.cancelled')}</p>}
      </div>
    </ScreenScaffold>
  )
}

export function RoomKeyScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const { reservation, keyCard, setKeyCard } = useSession()
  const setSuspended = useIdle((s) => s.setSuspended)

  async function encode() {
    if (!reservation) return
    setSuspended(true)
    setKeyCard({ kind: 'encoding', progress: 0 })
    const result = await services.keyCards.encode(reservation.roomNumber, Math.min(reservation.guests, 2), (progress) =>
      setKeyCard({ kind: 'encoding', progress }),
    )
    setSuspended(false)
    if (result.kind === 'success') {
      setKeyCard({ kind: 'done', cards: result.cards })
      await simulateDelay(1200)
      advance()
    } else {
      setKeyCard({ kind: 'failed' })
    }
  }

  const canEncode = keyCard.kind === 'notStarted' || keyCard.kind === 'failed'
  return (
    <ScreenScaffold
      testId="screen-room-key"
      footer={
        canEncode && (
          <Button onPress={() => void encode()} testId="room-key-encode">
            {keyCard.kind === 'failed' ? t('common.retry') : 'Encode key card'}
          </Button>
        )
      }
    >
      <div className={styles.content}>
        <PlaceholderNote>design in Phase 6</PlaceholderNote>
        <h1 className={styles.heading}>{t('roomKey.title')}</h1>
        {reservation && <p className={styles.body}>{t('roomKey.room', { room: reservation.roomNumber })}</p>}
        {keyCard.kind === 'encoding' && (
          <>
            <div className={styles.progress}>
              <div className={styles.progressFill} style={{ width: `${keyCard.progress * 100}%` }} />
            </div>
            <p className={styles.body}>{t('roomKey.encoding')}</p>
          </>
        )}
        {keyCard.kind === 'done' && <p className={styles.accent}>{t('roomKey.done')}</p>}
        {keyCard.kind === 'failed' && <p className={styles.accent}>{t('roomKey.failed')}</p>}
      </div>
    </ScreenScaffold>
  )
}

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
