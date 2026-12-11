import type { ReactNode } from 'react'
import { IconButton } from '../../design-system/components'
import { useLanguage } from '../../i18n/languageStore'
import { shortCode } from '../../i18n/languages'
import { useT } from '../../i18n/useT'
import { useCanGoBack, useJourney } from '../../journey/journeyStore'
import { topBarItems, topBarProgress } from '../../journey/steps'
import styles from './ScreenScaffold.module.css'

interface ScreenScaffoldProps {
  children?: ReactNode
  /** Bottom buttons, centred. */
  footer?: ReactNode
  /** Distance of the footer from the canvas bottom (Figma: 50; more when the keyboard is up). */
  footerBottom?: number
  testId?: string
}

/**
 * The shared layout of a kiosk screen, like a Figma screen template:
 * full-canvas content, a floating top bar (controls depend on the step)
 * and a centred bottom button row.
 */
export function ScreenScaffold({ children, footer, footerBottom = 50, testId }: ScreenScaffoldProps) {
  return (
    <section className={styles.screen} data-testid={testId}>
      {children}
      {footer && (
        <div className={styles.footer} style={{ bottom: footerBottom }}>
          {footer}
        </div>
      )}
      <TopBar />
    </section>
  )
}

/** Back, language and close. Figma: top of "01. Find booking" and "Nav bar". */
function TopBar() {
  const t = useT()
  const step = useJourney((s) => s.currentStep)
  const goBack = useJourney((s) => s.goBack)
  const restart = useJourney((s) => s.restart)
  const canGoBack = useCanGoBack()
  const language = useLanguage((s) => s.language)
  const openMenu = useLanguage((s) => s.openMenu)
  const items = topBarItems(step)
  const progress = topBarProgress(step)

  if (items.length === 0) return null

  return (
    <div className={styles.topBar}>
      {progress !== null && (
        <div className={styles.progress} role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span className={styles.progressFill} style={{ flexGrow: progress }} />
          <span className={styles.progressTrack} style={{ flexGrow: 1 - progress }} />
        </div>
      )}
      {items.includes('back') && (
        <IconButton
          icon="back"
          label={t('common.back')}
          onPress={goBack}
          className={canGoBack ? undefined : styles.hidden}
          testId="top-bar-back"
        />
      )}
      <span className={styles.spacer} />
      {items.includes('language') && (
        <button
          type="button"
          className={styles.languageSwitch}
          onClick={openMenu}
          aria-label={t('language.title')}
          data-testid="top-bar-language"
        >
          {shortCode(language)}
        </button>
      )}
      {items.includes('close') && (
        <IconButton
          icon="close"
          tone={step === 'bookingDetails' ? 'darkSubtle' : 'dark'}
          label={t('common.close')}
          onPress={restart}
          testId="top-bar-close"
        />
      )}
    </div>
  )
}
