import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button, ComboBox, ConfirmDialog, PencilIcon, SegmentedControl, TextField } from '../../design-system/components'
import fieldStyles from '../../design-system/components/TextField.module.css'
import { countryOptions } from '../../i18n/countries'
import { useLocale, useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { billingProblems, type BillingField, type BillingProblem, type GuestDetails, type InvoiceFor } from '../../models/guest'
import { useSession } from '../../session/sessionStore'
import { FieldGroup, FormScreen, revealFirstError, SectionTitle } from './FormScreen'
import styles from './FormScreen.module.css'

const reveal = { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.25 } }

/**
 * Data collection, step 1: Billing. Figma 9767:4606 (+ 4668 dialog, 4750 split name,
 * 4866 Myself, 4933 A company).
 *
 * - The guest's name comes from the booking. Tapping it asks to confirm,
 *   then it opens into First name / Last name.
 * - "The invoice is for" reveals the billing address (and company details).
 * - Continue checks everything at once and points out what's missing.
 */
export function BillingScreen() {
  const t = useT()
  const locale = useLocale()
  const advance = useJourney((s) => s.advance)
  const guest = useSession((s) => s.guest)
  const updateGuest = useSession((s) => s.updateGuest)

  const [askNameChange, setAskNameChange] = useState(false)
  const [showErrors, setShowErrors] = useState(false)
  const firstNameRef = useRef<HTMLInputElement>(null)
  const countries = useMemo(() => countryOptions(locale), [locale])

  const problems = showErrors ? billingProblems(guest) : {}
  const errorFor = (field: BillingField): string | null => message(problems[field], field)

  function message(problem: BillingProblem | undefined, field: BillingField): string | null {
    if (!problem) return null
    if (problem === 'invalidEmail') return t('billing.emailInvalid')
    return field === 'invoiceFor' ? t('data.chooseOne') : t('data.required')
  }

  const set = <K extends keyof GuestDetails>(key: K) => (value: GuestDetails[K]) => updateGuest({ [key]: value })

  function submit() {
    if (Object.keys(billingProblems(guest)).length === 0) {
      advance()
      return
    }
    setShowErrors(true)
    revealFirstError('screen-billing')
  }

  function changeName() {
    // Show the two fields right away and put the cursor in First name, still within
    // the tap, so iPadOS opens the keyboard.
    flushSync(() => {
      setAskNameChange(false)
      updateGuest({ nameChanged: true })
    })
    firstNameRef.current?.focus()
  }

  const invoiceOptions: ReadonlyArray<{ value: InvoiceFor; label: string }> = [
    { value: 'myself', label: t('billing.myself') },
    { value: 'company', label: t('billing.company') },
  ]

  return (
    <FormScreen
      testId="screen-billing"
      title={t('billing.title')}
      step={0}
      action={
        <Button onPress={submit} testId="billing-continue">
          {t('common.continue')}
        </Button>
      }
      overlay={
        <ConfirmDialog
          open={askNameChange}
          title={t('changeName.title')}
          message={t('changeName.message')}
          cancelLabel={t('changeName.keep')}
          confirmLabel={t('changeName.change')}
          onCancel={() => setAskNameChange(false)}
          onConfirm={changeName}
          testId="change-name"
        />
      }
    >
      <SectionTitle>{t('data.mainGuest')}</SectionTitle>
      <FieldGroup>
        {guest.nameChanged ? (
          <>
            <TextField
              label={t('billing.firstName')}
              value={guest.firstName}
              onChange={set('firstName')}
              error={errorFor('firstName')}
              enterKeyHint="next"
              inputRef={firstNameRef}
              testId="billing-first-name"
            />
            <TextField
              label={t('billing.lastName')}
              value={guest.lastName}
              onChange={set('lastName')}
              error={errorFor('lastName')}
              enterKeyHint="next"
              testId="billing-last-name"
            />
          </>
        ) : (
          <div className={fieldStyles.field} data-field>
            <span className={fieldStyles.label}>{t('billing.guestName')}</span>
            {/* The whole field is the button, not just the pencil. */}
            <button
              type="button"
              className={`${fieldStyles.box} ${fieldStyles.boxButton}`}
              onClick={() => setAskNameChange(true)}
              aria-label={`${t('billing.guestName')}: ${guest.firstName} ${guest.lastName}. ${t('billing.editName')}`}
              data-testid="billing-guest-name"
            >
              <span className={fieldStyles.valueButton}>
                <span>{`${guest.firstName} ${guest.lastName}`}</span>
                <span className={fieldStyles.trailingIcon}>
                  <PencilIcon />
                </span>
              </span>
            </button>
          </div>
        )}

        <TextField
          label={t('billing.email')}
          value={guest.email}
          onChange={set('email')}
          helper={t('billing.emailHelper')}
          error={errorFor('email')}
          inputMode="email"
          autoCapitalize="off"
          enterKeyHint="next"
          testId="billing-email"
        />
      </FieldGroup>

      <FieldGroup className={styles.section}>
        <SectionTitle>{t('billing.invoiceFor')}</SectionTitle>
        <SegmentedControl
          label={t('billing.invoiceFor')}
          options={invoiceOptions}
          value={guest.invoiceFor}
          onChange={set('invoiceFor')}
          error={errorFor('invoiceFor')}
          testId="billing-invoice"
        />
      </FieldGroup>

      <AnimatePresence initial={false}>
        {guest.invoiceFor === 'company' && (
          <motion.div key="company" className={`${styles.row} ${styles.afterChoice}`} {...reveal}>
            <TextField
              className={styles.wide}
              label={t('billing.companyName')}
              value={guest.companyName}
              onChange={set('companyName')}
              error={errorFor('companyName')}
              enterKeyHint="next"
              testId="billing-company-name"
            />
            <TextField
              className={styles.narrow}
              label={t('billing.vat')}
              labelSuffix={t('billing.optional')}
              value={guest.vatNumber}
              onChange={set('vatNumber')}
              autoCapitalize="characters"
              enterKeyHint="next"
              testId="billing-vat"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {guest.invoiceFor && (
        <motion.div
          key="address"
          className={guest.invoiceFor === 'company' ? styles.section : styles.afterChoice}
          {...reveal}
        >
          <SectionTitle>{t('billing.address')}</SectionTitle>
          <div className={styles.group}>
            <ComboBox
              label={t('billing.country')}
              options={countries}
              value={guest.country}
              onChange={set('country')}
              hint={t('billing.selectCountry')}
              noResults={t('data.noResults')}
              error={errorFor('country')}
              testId="billing-country"
            />
            <div className={styles.row}>
              <TextField
                className={styles.narrow}
                label={t('billing.postalCode')}
                value={guest.postalCode}
                onChange={set('postalCode')}
                error={errorFor('postalCode')}
                autoCapitalize="characters"
                enterKeyHint="next"
                testId="billing-postal-code"
              />
              <TextField
                className={styles.wide}
                label={t('billing.city')}
                value={guest.city}
                onChange={set('city')}
                error={errorFor('city')}
                enterKeyHint="next"
                testId="billing-city"
              />
            </div>
            <div className={styles.row}>
              <TextField
                className={styles.wide}
                label={t('billing.street')}
                value={guest.street}
                onChange={set('street')}
                error={errorFor('street')}
                enterKeyHint="next"
                testId="billing-street"
              />
              <TextField
                className={styles.narrow}
                label={t('billing.number')}
                value={guest.houseNumber}
                onChange={set('houseNumber')}
                error={errorFor('houseNumber')}
                autoCapitalize="characters"
                enterKeyHint="done"
                testId="billing-number"
              />
            </div>
          </div>
        </motion.div>
      )}
    </FormScreen>
  )
}
