import { motion } from 'motion/react'
import receipt from '../../assets/images/shapes/receipt.svg'
import { Button, RevealHeadline } from '../../design-system/components'
import { useLocale, useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { formatMoney, type Cents } from '../../models/money'
import { nights } from '../../models/reservation'
import { amountDueCents, isPaymentRequired, useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './PaymentOverviewScreen.module.css'

/** The receipt rises from the bottom while fading in, once the screen has faded in. */
const RECEIPT_ENTER = { duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] } as const

/**
 * Payment details: what's left to pay, on a receipt fixed to the bottom of the screen.
 * Figma: "11. Payment details — Room charges and city tax" (9772:6468).
 */
export function PaymentOverviewScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const session = useSession()
  const reservation = session.reservation
  const money = (cents: Cents) => formatMoney(cents, locale)
  const due = amountDueCents(session)

  return (
    <ScreenScaffold testId="screen-payment-overview">
      <RevealHeadline className={styles.headline}>{t('paymentOverview.title')}</RevealHeadline>

      <motion.div
        className={styles.receipt}
        initial={{ y: 240, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={RECEIPT_ENTER}
        data-testid="payment-receipt"
      >
        <img className={styles.paper} src={receipt} alt="" draggable={false} />

        <p className={styles.remainingLabel}>
          {isPaymentRequired(session) ? t('paymentOverview.remaining') : t('paymentOverview.nothingDue')}
        </p>
        <p className={styles.amount} data-testid="payment-due">
          {money(due)}
        </p>
        <div className={styles.action}>
          <Button onPress={advance} testId="overview-continue">
            {isPaymentRequired(session) ? t('paymentOverview.continue') : t('common.continue')}
          </Button>
        </div>

        {reservation && (
          <>
            <hr className={`${styles.rule} ${styles.ruleTop}`} />
            <div className={`${styles.line} ${styles.totals}`}>
              <span>{t('paymentOverview.totalCharges')}</span>
              <span>{money(reservation.totalCents + reservation.cityTaxCents)}</span>
            </div>
            {reservation.paidCents > 0 && (
              <div className={`${styles.line} ${styles.paid}`}>
                <span>{t('paymentOverview.alreadyPaid')}</span>
                <span>- {money(reservation.paidCents)}</span>
              </div>
            )}

            <hr className={`${styles.rule} ${styles.ruleBottom}`} />
            <div className={`${styles.line} ${styles.roomTitle}`}>
              <span>{t('paymentOverview.roomCharges')}</span>
            </div>
            <div className={`${styles.line} ${styles.detail} ${styles.roomLine}`}>
              <span>
                {t('paymentOverview.roomLine', {
                  room: reservation.roomType,
                  nights: t('booking.nights', { count: nights(reservation) }),
                })}
              </span>
              <span className={styles.value}>{money(reservation.totalCents)}</span>
            </div>
            <div className={`${styles.line} ${styles.taxTitle}`}>
              <span>{t('paymentOverview.taxes')}</span>
            </div>
            <div className={`${styles.line} ${styles.detail} ${styles.taxLine}`}>
              <span>{t('paymentOverview.cityTax', { count: reservation.guests })}</span>
              <span className={styles.value}>{money(reservation.cityTaxCents)}</span>
            </div>
          </>
        )}
      </motion.div>
    </ScreenScaffold>
  )
}
