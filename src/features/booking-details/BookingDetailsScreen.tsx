import { useEffect, useRef, useState } from 'react'
import ace from '../../assets/images/collage/ace.webp'
import cup from '../../assets/images/collage/cup.webp'
import disco from '../../assets/images/collage/disco.webp'
import glass from '../../assets/images/collage/glass.webp'
import guitar from '../../assets/images/collage/guitar.webp'
import lamp from '../../assets/images/collage/lamp.webp'
import olive1 from '../../assets/images/collage/olive-1.webp'
import olive2 from '../../assets/images/collage/olive-2.webp'
import record from '../../assets/images/collage/record.webp'
import speaker from '../../assets/images/collage/speaker.webp'
import { BreakdownCard, Button, Float, InfoIcon, InfoSheet, Reveal, RevealHeadline, type BreakdownRow } from '../../design-system/components'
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
/**
 * The header visuals (Figma "Header image 1–4"), each object back to front. Every time this
 * screen opens it shows the next one, also for the next guest (Mark, 2026-12-15). No sparkles.
 */
const COLLAGES = [
  [
    { src: speaker, className: styles.v1Speaker },
    { src: glass, className: styles.v1Glass },
    { src: lamp, className: styles.v1Lamp },
  ],
  [
    { src: speaker, className: styles.v2Speaker },
    { src: record, className: styles.v2Record },
    { src: ace, className: styles.v2Ace },
  ],
  [
    { src: lamp, className: styles.v3Lamp },
    { src: speaker, className: styles.v3Speaker },
    { src: cup, className: styles.v3Cup },
  ],
  [
    { src: disco, className: styles.v4Disco },
    { src: guitar, className: styles.v4Guitar },
    { src: olive1, className: styles.v4Olive1 },
    { src: olive2, className: styles.v4Olive2 },
  ],
]

/** How many times this screen has opened since the app started (memory only, not guest data). */
let visits = 0

/** The visual for this visit; the counter moves on once the screen has opened. */
function useCollage() {
  const [collage] = useState(() => COLLAGES[visits % COLLAGES.length]!)
  const counted = useRef(false)
  useEffect(() => {
    if (counted.current) return
    counted.current = true
    visits += 1
  }, [])
  return collage
}

/** The header objects float half as far as on the screensaver (Mark, 2026-12-15). */
const COLLAGE_FLOAT = 0.5

/** Parts start 0.15 s in, 0.09 s apart. */
const PART_START = 0.15
const PART_STAGGER = 0.09

export function BookingDetailsScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const goBack = useJourney((s) => s.goBack)
  const reservation = useSession((s) => s.reservation)
  const setReservation = useSession((s) => s.setReservation)
  const collage = useCollage()
  // The name sits below the collage and "Booked by", so it waits for them (3 or 4 objects + 1).
  const nameDelay = PART_START + (collage.length + 1) * PART_STAGGER
  const [dialog, setDialog] = useState<Dialog>(null)

  const money = (cents: number) => formatMoney(cents, locale)
  const language = useLanguage((s) => s.language)
  const date = (value: Date) => formatDayMonth(value, language)
  const time = (value: Date) => formatHour(value, language)

  return (
    <ScreenScaffold
      testId="screen-booking-details"
      revealDelay={0.15}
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
      {/* The header collage: each object comes in on its own and then floats, like on the screensaver. */}
      <div className={styles.collage} aria-hidden="true">
        {collage.map(({ src, className }, i) => (
          <Reveal key={className} as="span" className={className}>
            <Float index={i} amount={COLLAGE_FLOAT}>
              <img src={src} alt="" draggable={false} />
            </Float>
          </Reveal>
        ))}
      </div>

      {reservation && (
        <div className={styles.summary}>
          <Reveal as="p" className={styles.bookedBy}>
            {t('booking.bookedBy')}
          </Reveal>
          <RevealHeadline className={styles.name} delay={nameDelay} testId="booking-name">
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
