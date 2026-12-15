import { useState } from 'react'
import flare from '../../assets/images/collage/flare.webp'
import glass from '../../assets/images/collage/glass.webp'
import lamp from '../../assets/images/collage/lamp.webp'
import speaker from '../../assets/images/collage/speaker.webp'
import { BreakdownCard, Button, InfoIcon, InfoSheet, Reveal, RevealHeadline, type BreakdownRow } from '../../design-system/components'
import { formatDayMonth, formatHour } from '../../i18n/format'
import { useLanguage } from '../../i18n/languageStore'
import { useLocale, useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { formatMoney } from '../../models/money'
import { fullName, nights, outstandingCents, type Reservation } from '../../models/reservation'
import { useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './BookingDetailsScreen.module.css'

type Dialog = 'openBalance' | 'breakfast' | null

/**
 * Booking overview, with the info dialogs "Open balance" (Figma 07) and
 * "Breakfast" (Figma 10) behind the (i) buttons.
 */
export function BookingDetailsScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const goBack = useJourney((s) => s.goBack)
  const reservation = useSession((s) => s.reservation)
  const setReservation = useSession((s) => s.setReservation)
  const [dialog, setDialog] = useState<Dialog>(null)

  const money = (cents: number) => formatMoney(cents, locale)
  const language = useLanguage((s) => s.language)
  const date = (value: Date) => formatDayMonth(value, language)
  const time = (value: Date) => formatHour(value, language)

  return (
    <ScreenScaffold
      testId="screen-booking-details"
      footer={
        <>
          <Button
            variant="secondary"
            onPress={() => {
              setReservation(null)
              goBack()
            }}
            testId="booking-not-mine"
          >
            {t('booking.notMine')}
          </Button>
          {/* Primary on the right (Mark, 2026-12-14). */}
          <Button onPress={advance} testId="booking-continue">
            {t('booking.continue')}
          </Button>
        </>
      }
    >
      <Reveal className={styles.collage} aria-hidden="true">
        <img className={styles.speaker} src={speaker} alt="" draggable={false} />
        <img className={styles.glass} src={glass} alt="" draggable={false} />
        <img className={styles.lamp} src={lamp} alt="" draggable={false} />
        <img className={styles.flare} src={flare} alt="" draggable={false} />
      </Reveal>

      {reservation && (
        <div className={styles.summary}>
          <Reveal as="p" className={styles.bookedBy}>
            {t('booking.bookedBy')}
          </Reveal>
          <RevealHeadline className={styles.name} testId="booking-name">
            {fullName(reservation)}
          </RevealHeadline>

          <Reveal as="p" className={styles.stats}>
            <span>{t('booking.nights', { count: nights(reservation) })}</span>
            <span>·</span>
            <span>{t('booking.rooms', { count: reservation.rooms })}</span>
            <span>·</span>
            <span>{t('booking.guests', { count: reservation.guests })}</span>
            {reservation.pets > 0 && (
              <>
                <span>·</span>
                <span>{t('booking.dogs', { count: reservation.pets })}</span>
              </>
            )}
          </Reveal>

          <Reveal className={styles.dates}>
            <div className={styles.dateColumn}>
              <span className={styles.dateLabel}>{t('booking.checkIn')}</span>
              <span className={styles.dateValue}>{date(reservation.checkIn)}</span>
              <span className={styles.dateLabel}>{t('booking.from', { time: time(reservation.checkIn) })}</span>
            </div>
            <div className={styles.dateColumn}>
              <span className={styles.dateLabel}>{t('booking.checkOut')}</span>
              <span className={styles.dateValue}>{date(reservation.checkOut)}</span>
              <span className={styles.dateLabel}>{t('booking.until', { time: time(reservation.checkOut) })}</span>
            </div>
          </Reveal>

          <Reveal className={styles.info}>
            {outstandingCents(reservation) > 0 && (
              <>
                <span className={styles.infoGroup}>
                  <span>{t('booking.openBalance')}</span>
                  <span className={styles.amount}>{money(outstandingCents(reservation))}</span>
                  <InfoDot label={t('dialog.balance.title')} onPress={() => setDialog('openBalance')} testId="booking-info-balance" />
                </span>
                <span>·</span>
              </>
            )}
            <span className={styles.infoGroup}>
              <span>{t(reservation.breakfastIncluded ? 'booking.breakfastIncluded' : 'booking.breakfastNotAdded')}</span>
              {!reservation.breakfastIncluded && (
                <InfoDot label={t('dialog.breakfast.title')} onPress={() => setDialog('breakfast')} testId="booking-info-breakfast" />
              )}
            </span>
          </Reveal>
        </div>
      )}

      <InfoSheet
        open={dialog === 'openBalance'}
        title={t('dialog.balance.title')}
        message={t('dialog.balance.message')}
        buttonLabel={t('dialog.ok')}
        closeLabel={t('common.close')}
        onClose={() => setDialog(null)}
        testId="dialog-open-balance"
      >
        {reservation && <BreakdownCard rows={balanceRows(reservation, t, money)} />}
      </InfoSheet>

      <InfoSheet
        open={dialog === 'breakfast'}
        title={t('dialog.breakfast.title')}
        message={t('dialog.breakfast.message')}
        buttonLabel={t('dialog.ok')}
        closeLabel={t('common.close')}
        onClose={() => setDialog(null)}
        testId="dialog-breakfast"
      />
    </ScreenScaffold>
  )
}

function balanceRows(
  reservation: Reservation,
  t: ReturnType<typeof useT>,
  money: (cents: number) => string,
): BreakdownRow[] {
  const rows: BreakdownRow[] = []
  if (reservation.paidCents !== reservation.totalCents) {
    rows.push({ label: t('dialog.balance.roomTotal'), amount: money(reservation.totalCents) })
  }
  rows.push({ label: t('dialog.balance.paid'), amount: money(reservation.paidCents) })
  rows.push({ label: t('dialog.balance.cityTax'), amount: money(reservation.cityTaxCents) })
  rows.push({ label: t('dialog.balance.remaining'), amount: money(outstandingCents(reservation)), isTotal: true })
  return rows
}

function InfoDot({ label, onPress, testId }: { label: string; onPress: () => void; testId: string }) {
  return (
    <button type="button" className={styles.infoDot} onClick={onPress} aria-label={label} data-testid={testId}>
      <InfoIcon />
    </button>
  )
}
