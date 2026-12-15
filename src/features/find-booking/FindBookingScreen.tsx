import { useRef, useState } from 'react'
import { useCanvas } from '../../app/canvasStore'
import { Button, Reveal, RevealHeadline, TextField } from '../../design-system/components'
import { wiggleInvalidFields } from '../../design-system/wiggle'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { fullName, type Reservation } from '../../models/reservation'
import { services } from '../../services'
import { useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './FindBookingScreen.module.css'

/**
 * Find booking by last name.
 * - Empty name → error state on the field
 * - No match → error state with "couldn't find" message
 * - One match → Booking details
 * - Several matches → the guest picks one (design pending)
 * The button rides up with the keyboard, staying 50 px above it (Figma 02).
 */
export function FindBookingScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const setReservation = useSession((s) => s.setReservation)
  const keyboardOverlap = useCanvas((s) => s.keyboardOverlap)

  const [lastName, setLastName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [matches, setMatches] = useState<Reservation[]>([])
  const isSearching = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function choose(reservation: Reservation) {
    setReservation(reservation)
    advance()
  }

  async function search() {
    const name = lastName.trim()
    if (!name) {
      setError(t('findBooking.emptyError'))
      wiggleInvalidFields(screenElement())
      return
    }
    if (isSearching.current) return
    isSearching.current = true
    inputRef.current?.blur()
    setError(null)
    const results = await services.reservations.search(name)
    isSearching.current = false

    if (results.length === 0) {
      setError(t('findBooking.notFound'))
      wiggleInvalidFields(screenElement())
    } else if (results.length === 1 && results[0]) choose(results[0])
    else setMatches(results)
  }

  return (
    <ScreenScaffold
      testId="screen-find-booking"
      footerBottom={50 + keyboardOverlap}
      footer={
        <Button onPress={() => void search()} testId="find-booking-submit">
          {t('findBooking.submit')}
        </Button>
      }
    >
      {/* Tapping outside the field closes the keyboard. */}
      <div className={styles.background} onPointerDown={() => inputRef.current?.blur()} />

      <RevealHeadline className={styles.headline}>{t('findBooking.title')}</RevealHeadline>

      <Reveal className={styles.form}>
        <TextField
          label={t('findBooking.lastName')}
          value={lastName}
          onChange={(value) => {
            setLastName(value)
            setError(null)
            setMatches([])
          }}
          error={error}
          autoComplete="family-name"
          enterKeyHint="search"
          onSubmit={() => void search()}
          inputRef={inputRef}
          testId="find-booking-last-name"
        />

        {matches.length > 1 && (
          <div className={styles.matches}>
            <p className={styles.matchesText}>{t('findBooking.multiple')}</p>
            {matches.map((reservation) => (
              <Button key={reservation.id} variant="secondary" onPress={() => choose(reservation)}>
                {`${fullName(reservation)} · ${reservation.id}`}
              </Button>
            ))}
          </div>
        )}
      </Reveal>
    </ScreenScaffold>
  )
}

function screenElement(): HTMLElement | null {
  return document.querySelector('[data-testid="screen-find-booking"]')
}
