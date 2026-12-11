import { useMemo, useState } from 'react'
import { Button, ComboBox, DateField, emptySignature } from '../../design-system/components'
import { countryOptions } from '../../i18n/countries'
import { useLocale, useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { hasSignature, personalProblems } from '../../models/guest'
import { useSession } from '../../session/sessionStore'
import { FormScreen, revealFirstError, SectionTitle } from './FormScreen'
import styles from './FormScreen.module.css'
import { SignatureSheet } from './SignatureSheet'

/**
 * Data collection, step 2: About you, then the signature.
 * Figma 9767:4815 (form) and 9767:5765 / 5854 (signature sheet).
 */
export function AboutYouScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const guest = useSession((s) => s.guest)
  const updateGuest = useSession((s) => s.updateGuest)
  const countries = useMemo(() => countryOptions(locale), [locale])

  const [showErrors, setShowErrors] = useState(false)
  const [signing, setSigning] = useState(false)
  const [signatureMissing, setSignatureMissing] = useState(false)

  const problems = showErrors ? personalProblems(guest) : {}
  const dateError =
    problems.dateOfBirth === 'required'
      ? t('data.required')
      : problems.dateOfBirth === 'future'
        ? t('aboutYou.dateFuture')
        : problems.dateOfBirth
          ? t('aboutYou.dateInvalid')
          : null

  function continueToSignature() {
    if (Object.keys(personalProblems(guest)).length > 0) {
      setShowErrors(true)
      revealFirstError('screen-about-you')
      return
    }
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    setSignatureMissing(false)
    setSigning(true)
  }

  function submit() {
    if (!hasSignature(useSession.getState().guest)) {
      setSignatureMissing(true)
      return
    }
    advance()
  }

  return (
    <FormScreen
      testId="screen-about-you"
      title={t('aboutYou.title')}
      step={1}
      action={
        <Button onPress={continueToSignature} testId="about-you-continue">
          {t('aboutYou.continue')}
        </Button>
      }
      overlay={
        <SignatureSheet
          open={signing}
          name={guest.firstName}
          value={guest.signature ?? emptySignature()}
          onChange={(signature) => {
            updateGuest({ signature })
            if (signature.strokes.length > 0) setSignatureMissing(false)
          }}
          showEmptyError={signatureMissing}
          onClose={() => setSigning(false)}
          onSubmit={submit}
        />
      }
    >
      <SectionTitle>{t('data.mainGuest')}</SectionTitle>
      <div className={styles.group}>
        <ComboBox
          label={t('aboutYou.nationality')}
          options={countries}
          value={guest.nationality}
          onChange={(nationality) => updateGuest({ nationality })}
          hint={t('aboutYou.selectNationality')}
          noResults={t('data.noResults')}
          error={problems.nationality ? t('data.required') : null}
          testId="about-you-nationality"
        />
        <DateField
          label={t('aboutYou.dateOfBirth')}
          value={guest.dateOfBirth}
          onChange={(dateOfBirth) => updateGuest({ dateOfBirth })}
          placeholders={{ day: t('aboutYou.day'), month: t('aboutYou.month'), year: t('aboutYou.year') }}
          error={dateError}
          testId="about-you-dob"
        />
      </div>
    </FormScreen>
  )
}
