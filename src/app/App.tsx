import { AnimatePresence, motion, useIsPresent } from 'motion/react'
import type { JSX, ReactNode } from 'react'
import { DemoPanelHost } from '../debug/DemoPanel'
import { BookingDetailsScreen } from '../features/booking-details/BookingDetailsScreen'
import { AboutYouScreen } from '../features/data-collection/AboutYouScreen'
import { BillingScreen } from '../features/data-collection/BillingScreen'
import { FindBookingScreen } from '../features/find-booking/FindBookingScreen'
import { IntroScreen } from '../features/intro/IntroScreen'
import { GreenOptionScreen } from '../features/green-option/GreenOptionScreen'
import { PaymentOverviewScreen } from '../features/payment-overview/PaymentOverviewScreen'
import { PaymentScreen } from '../features/payment/PaymentScreen'
import { AnotherKeyScreen } from '../features/another-key/AnotherKeyScreen'
import { KeyReadyScreen } from '../features/key-ready/KeyReadyScreen'
import { RoomKeyScreen } from '../features/room-key/RoomKeyScreen'
import { ScreensaverScreen } from '../features/screensaver/ScreensaverScreen'
import { IdleWarning } from '../features/shared/IdleWarning'
import { LanguagePickers } from '../features/shared/LanguagePickers'
import { useJourney } from '../journey/journeyStore'
import type { Step } from '../journey/steps'
import styles from './App.module.css'
import { KioskCanvas } from './KioskCanvas'

/** Which screen shows for each step. A new screen = one line here. */
const SCREENS: Record<Step, () => JSX.Element> = {
  screensaver: ScreensaverScreen,
  intro: IntroScreen,
  findBooking: FindBookingScreen,
  bookingDetails: BookingDetailsScreen,
  billing: BillingScreen,
  aboutYou: AboutYouScreen,
  greenOption: GreenOptionScreen,
  paymentOverview: PaymentOverviewScreen,
  payment: PaymentScreen,
  roomKey: RoomKeyScreen,
  anotherKey: AnotherKeyScreen,
  end: KeyReadyScreen,
}

/**
 * The root: the current step's screen (cross-fading between steps), with
 * the kiosk-wide overlays on top.
 */
export function App() {
  const step = useJourney((s) => s.currentStep)
  const Screen = SCREENS[step]

  return (
    <KioskCanvas>
      <AnimatePresence initial={false}>
        <ScreenLayer key={step}>
          <Screen />
        </ScreenLayer>
      </AnimatePresence>
      <LanguagePickers />
      <IdleWarning />
      <DemoPanelHost />
    </KioskCanvas>
  )
}

/**
 * One screen, cross-fading in and out. While fading out it ignores taps and
 * is hidden from assistive tech, so only the new screen can be used.
 */
function ScreenLayer({ children }: { children: ReactNode }) {
  const isPresent = useIsPresent()
  return (
    <motion.div
      className={styles.screenLayer}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      inert={!isPresent}
      aria-hidden={!isPresent}
      style={{ pointerEvents: isPresent ? 'auto' : 'none' }}
    >
      {children}
    </motion.div>
  )
}
