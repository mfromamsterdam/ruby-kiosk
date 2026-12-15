import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useIdle } from '../../app/idleStore'
import handPoint from '../../assets/images/payment/hand-point.webp'
import handRock from '../../assets/images/payment/hand-rock.webp'
import terminal from '../../assets/images/payment/terminal.webp'
import waveGreen from '../../assets/images/payment/wave-green.svg'
import wavePurple from '../../assets/images/payment/wave-purple.svg'
import { Button, Reveal, RevealHeadline, TextLink } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { services } from '../../services'
import { amountDueCents, useSession } from '../../session/sessionStore'
import { HelpSheet } from '../shared/HelpSheet'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './PaymentScreen.module.css'

const SWAP = { duration: 0.35, ease: 'easeInOut' } as const

/**
 * Payment at the card terminal next to the kiosk.
 * Figma: "Payment to be done" (9780:7135), "Payment successful" (9780:7168), help overlay (9775:6971).
 *
 * Demo: the terminal is simulated, so tapping the illustration stands in for the guest
 * paying (outcome set in the demo panel). The wavy shape behind the terminal turns slowly (15° every 6 s).
 */
export function PaymentScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const payment = useSession((s) => s.payment)
  const setPayment = useSession((s) => s.setPayment)
  const setSuspended = useIdle((s) => s.setSuspended)
  const [isHelpOpen, setHelpOpen] = useState(false)

  const isPaid = payment.kind === 'paid'
  const canPay = payment.kind !== 'processing' && !isPaid

  async function pay() {
    if (!canPay) return
    setSuspended(true)
    setPayment({ kind: 'processing' })
    const result = await services.payments.charge(amountDueCents(useSession.getState()))
    setSuspended(false)
    if (result.kind === 'approved') setPayment({ kind: 'paid', transactionId: result.transactionId })
    else setPayment({ kind: result.kind })
  }

  const instruction =
    payment.kind === 'processing'
      ? t('payment.processing')
      : payment.kind === 'declined'
        ? t('payment.declined')
        : payment.kind === 'cancelled'
          ? t('payment.cancelled')
          : t('payment.instruction')

  return (
    <ScreenScaffold testId="screen-payment">
      <RevealHeadline className={styles.headline}>{t('payment.title')}</RevealHeadline>

      {/* The whole illustration is the demo "card tap". */}
      <button
        type="button"
        className={styles.illustration}
        onClick={() => void pay()}
        disabled={!canPay}
        aria-label={t('payment.terminal')}
        data-testid="payment-simulate"
        data-state={payment.kind}
      >
        {/* The turning wave, terminal and hand move in together, as one picture. */}
        <Reveal as="span" className={styles.art}>
          <img className={styles.wave} src={isPaid ? waveGreen : wavePurple} alt="" draggable={false} />
          <span className={styles.shadow} />
          <img className={styles.terminal} src={terminal} alt="" draggable={false} />
          <span className={`${styles.screen} ${isPaid ? styles.screenSuccess : ''}`} />
          <AnimatePresence initial={false} mode="popLayout">
          {isPaid ? (
            <motion.span key="success" className={styles.layer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={SWAP}>
              <span className={`${styles.screenLabel} ${styles.screenLabelSuccess}`}>{t('payment.approved')}</span>
              <span className={styles.rockClip}>
                <span className={styles.rockOuter}>
                  <span className={styles.rockInner}>
                    <img src={handRock} alt="" draggable={false} />
                  </span>
                </span>
              </span>
            </motion.span>
          ) : (
            <motion.span key="waiting" className={styles.layer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={SWAP}>
              <span className={styles.screenLabel}>{t('payment.terminal')}</span>
              <span className={styles.point}>
                <img src={handPoint} alt="" draggable={false} />
              </span>
            </motion.span>
          )}
          </AnimatePresence>
        </Reveal>
      </button>

      {isPaid ? (
        <Reveal className={styles.footer}>
          <Button onPress={advance} testId="payment-continue">
            {t('common.continue')}
          </Button>
        </Reveal>
      ) : (
        <>
          <Reveal as="p" className={styles.instruction} role="status" testId="payment-instruction">
            {instruction}
          </Reveal>
          <Reveal className={styles.footer}>
            <TextLink size="sm" onPress={() => setHelpOpen(true)} testId="payment-help">
              {t('help.link')}
            </TextLink>
          </Reveal>
        </>
      )}

      <HelpSheet open={isHelpOpen} onClose={() => setHelpOpen(false)} />
    </ScreenScaffold>
  )
}
