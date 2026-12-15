import glove from '../../assets/images/green-option/glove-drink.webp'
import { Button, Reveal, RevealHeadline, TextLink } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { useSession } from '../../session/sessionStore'
import { ScreenScaffold } from '../shared/ScreenScaffold'
import styles from './GreenOptionScreen.module.css'

/**
 * Green option: skip room cleaning in exchange for a free drink.
 * Figma: "02 Find Reservation: Last Name" (9772:6708) — the gloved hand with a drink.
 */
export function GreenOptionScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const setGreenOption = useSession((s) => s.setGreenOption)

  const choose = (skipCleaning: boolean) => {
    setGreenOption(skipCleaning)
    advance()
  }

  return (
    <ScreenScaffold testId="screen-green-option">
      <RevealHeadline className={styles.headline}>{t('greenOption.title')}</RevealHeadline>
      <Reveal className={styles.illustration} aria-hidden="true">
        <img src={glove} alt="" draggable={false} />
      </Reveal>
      <Reveal className={styles.primary}>
        <Button onPress={() => choose(true)} testId="green-yes">
          {t('greenOption.yes')}
        </Button>
      </Reveal>
      <Reveal className={styles.secondary}>
        <TextLink onPress={() => choose(false)} testId="green-no">
          {t('greenOption.no')}
        </TextLink>
      </Reveal>
    </ScreenScaffold>
  )
}
