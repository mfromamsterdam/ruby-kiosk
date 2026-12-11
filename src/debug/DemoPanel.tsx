import { useEffect, useRef, useState } from 'react'
import { IconButton } from '../design-system/components'
import { NATIVE_NAMES } from '../i18n/languages'
import { useLanguage } from '../i18n/languageStore'
import { useJourney } from '../journey/journeyStore'
import { STEP_NAMES, STEPS } from '../journey/steps'
import { formatMoney } from '../models/money'
import { fullName } from '../models/reservation'
import { useDemo, type KeyCardOutcome, type PaymentOutcome } from '../services/mocks/demoStore'
import { SAMPLE_BOOKINGS } from '../services/mocks/sampleBookings'
import { amountDueCents, useSession } from '../session/sessionStore'
import { ComponentGallery } from './ComponentGallery'
import styles from './Debug.module.css'

/**
 * Hidden demo controls. Open by long-pressing the bottom-left corner for
 * 2 seconds, or Shift + D on a keyboard. Never seen by guests; English only.
 */
export function DemoPanelHost() {
  const [isOpen, setOpen] = useState(false)
  const [isGalleryOpen, setGalleryOpen] = useState(false)
  const pressTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.shiftKey && event.key.toLowerCase() === 'd' && !(event.target instanceof HTMLInputElement)) {
        setOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const startPress = () => {
    pressTimer.current = window.setTimeout(() => setOpen(true), 2000)
  }
  const cancelPress = () => window.clearTimeout(pressTimer.current)

  return (
    <>
      <div
        className={styles.trigger}
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onPointerCancel={cancelPress}
        data-testid="demo-trigger"
      />
      {isOpen && (
        <DemoPanel
          onClose={() => setOpen(false)}
          onOpenGallery={() => {
            setOpen(false)
            setGalleryOpen(true)
          }}
        />
      )}
      {isGalleryOpen && <ComponentGallery onClose={() => setGalleryOpen(false)} />}
    </>
  )
}

function DemoPanel({ onClose, onOpenGallery }: { onClose: () => void; onOpenGallery: () => void }) {
  const { currentStep, restart, debugJump } = useJourney()
  const session = useSession()
  const language = useLanguage((s) => s.language)
  const demo = useDemo()

  const paymentOptions: { value: PaymentOutcome; label: string }[] = [
    { value: 'approve', label: 'Approve' },
    { value: 'decline', label: 'Decline' },
    { value: 'cancel', label: 'Guest cancels' },
  ]
  const keyOptions: { value: KeyCardOutcome; label: string }[] = [
    { value: 'success', label: 'Success' },
    { value: 'fail', label: 'Fail' },
  ]

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.panel} scrollable`} onClick={(event) => event.stopPropagation()} data-testid="demo-panel">
        <div className={styles.header}>
          <h2>Demo panel</h2>
          <IconButton icon="close" label="Close" onPress={onClose} />
        </div>

        <div className={styles.section}>
          <h3>Session</h3>
          <div className={styles.row}><span className={styles.muted}>Step</span><span>{STEP_NAMES[currentStep]}</span></div>
          <div className={styles.row}><span className={styles.muted}>Language</span><span>{NATIVE_NAMES[language]}</span></div>
          <div className={styles.row}>
            <span className={styles.muted}>Booking</span>
            <span>{session.reservation ? `${fullName(session.reservation)} · ${session.reservation.id}` : 'none'}</span>
          </div>
          <div className={styles.row}><span className={styles.muted}>Amount due</span><span>{formatMoney(amountDueCents(session), 'en-GB')}</span></div>
          <div className={styles.chips} style={{ marginTop: 10 }}>
            <button type="button" className={styles.chip} onClick={() => { restart(); onClose() }}>Restart (next guest)</button>
            <button type="button" className={styles.chip} onClick={onOpenGallery}>Component gallery</button>
            <button type="button" className={styles.chip} onClick={() => { fillTestDetails(); onClose() }}>Fill in test details</button>
          </div>
        </div>

        <div className={styles.section}>
          <h3>Jump to step (skips the journey rules)</h3>
          <div className={styles.chips}>
            {STEPS.map((step) => (
              <button key={step} type="button" className={step === currentStep ? styles.chipActive : styles.chip} onClick={() => { debugJump(step); onClose() }}>
                {STEP_NAMES[step]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h3>Card terminal</h3>
          <div className={styles.chips}>
            {paymentOptions.map((option) => (
              <button key={option.value} type="button" className={demo.paymentOutcome === option.value ? styles.chipActive : styles.chip} onClick={() => demo.set({ paymentOutcome: option.value })}>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h3>Key encoder</h3>
          <div className={styles.chips}>
            {keyOptions.map((option) => (
              <button key={option.value} type="button" className={demo.keyCardOutcome === option.value ? styles.chipActive : styles.chip} onClick={() => demo.set({ keyCardOutcome: option.value })}>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h3>Kiosk</h3>
          <div className={styles.chips}>
            <button type="button" className={demo.idleTimeoutEnabled ? styles.chipActive : styles.chip} onClick={() => demo.set({ idleTimeoutEnabled: !demo.idleTimeoutEnabled })}>
              Idle timeout {demo.idleTimeoutEnabled ? 'on' : 'off'}
            </button>
            <button type="button" className={demo.fastMode ? styles.chipActive : styles.chip} onClick={() => demo.set({ fastMode: !demo.fastMode })}>
              Skip waiting times {demo.fastMode ? 'on' : 'off'}
            </button>
          </div>
        </div>

        <div className={styles.section}>
          <h3>Sample guests (type the last name on Find booking)</h3>
          {SAMPLE_BOOKINGS.map((sample) => (
            <div key={sample.reference} className={styles.guest}>
              <strong>{sample.firstName} {sample.lastName}</strong> <span className={styles.muted}>— {sample.scenario}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Demo shortcut: fill Billing and About you with test data (the signature is still yours to draw). */
function fillTestDetails() {
  useSession.getState().updateGuest({
    email: 'test@ruby-hotels.com',
    invoiceFor: 'myself',
    country: 'NL',
    postalCode: '1012 JS',
    city: 'Amsterdam',
    street: 'Damrak',
    houseNumber: '1',
    nationality: 'NL',
    dateOfBirth: { day: '01', month: '06', year: '1990' },
  })
}
