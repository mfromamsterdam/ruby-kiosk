import { useEffect, useState } from 'react'
import {
  BreakdownCard,
  Button,
  ComboBox,
  ConfirmDialog,
  DateField,
  emptySignature,
  Flag,
  IconButton,
  InfoSheet,
  Float,
  LanguageOption,
  Reveal,
  RevealGroup,
  RevealHeadline,
  ScrollIndicator,
  SegmentedControl,
  SignaturePad,
  Stepper,
  TextField,
  TextLink,
} from '../design-system/components'
import { countryOptions } from '../i18n/countries'
import { KeyCard } from '../features/room-key/KeyCard'
import { FlipCounter } from '../features/shared/FlipCounter'
import type from '../design-system/typography.module.css'
import { INTRO_PICKS } from '../i18n/languages'
import { useLocale, useT } from '../i18n/useT'
import type { DateParts } from '../models/guest'
import styles from './Debug.module.css'

const COLORS = [
  'neutral-0', 'neutral-200', 'neutral-300', 'neutral-400', 'neutral-500',
  'neutral-600', 'neutral-700', 'neutral-800', 'neutral-900', 'neutral-1000',
  'yellow-500', 'paper-0', 'red-500', 'red-brand',
  'ink-white', 'ink-blue', 'ink-mint', 'ink-yellow', 'ink-lavender',
]

const TEXT_STYLES = ['display', 'heading', 'headline', 'sheetTitle', 'title', 'sectionTitle', 'body', 'bodyStrong', 'button', 'label', 'option', 'helper', 'stepLabel', 'caption'] as const

/**
 * The design system on one page, in the current language. Open it from the
 * demo panel to review components on the actual iPad. Add new components here.
 */
export function ComponentGallery({ onClose }: { onClose: () => void }) {
  const t = useT()
  const [value, setValue] = useState('Toonen')
  const [empty, setEmpty] = useState('')
  const [isSheetOpen, setSheetOpen] = useState(false)
  const [isDialogOpen, setDialogOpen] = useState(false)
  const [country, setCountry] = useState('')
  const [date, setDate] = useState<DateParts>({ day: '', month: '', year: '' })
  const [choice, setChoice] = useState<'a' | 'b' | null>(null)
  const [signature, setSignature] = useState(emptySignature())
  const [isIndicatorShown, setIndicatorShown] = useState(true)
  const locale = useLocale()

  return (
    <div className={styles.gallery} data-testid="component-gallery">
      <IconButton icon="close" label="Close" onPress={onClose} className={styles.galleryClose} />
      <div className={`${styles.galleryScroll} scrollable`}>
        <section className={styles.gallerySection}>
          <h3>Colours</h3>
          <div className={styles.swatches}>
            {COLORS.map((name) => (
              <div key={name}>
                <div className={styles.swatch} style={{ background: `var(--${name})` }} />
                <p className={styles.caption}>{name}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Type styles</h3>
          <div className={styles.stack}>
            {TEXT_STYLES.map((name) => (
              <div key={name}>
                <p className={styles.caption}>{name}</p>
                <p className={type[name]}>{t('booking.continue')}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Float (screensaver, booking header)</h3>
          <span style={{ display: 'inline-block', width: 120, height: 120 }}>
            <Float>
              <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', background: 'var(--yellow-500)' }} />
            </Float>
          </span>
        </section>

        <section className={styles.gallerySection}>
          <h3>Stagger reveal</h3>
          <GalleryReveal />
        </section>

        <section className={styles.gallerySection}>
          <h3>Key card (held, and tilted with the number blurred)</h3>
          <div className={styles.inline} style={{ height: 300, overflow: 'hidden' }}>
            <span style={{ zoom: 0.5 }}>
              <KeyCard room="204" pose="held" />
            </span>
            <span style={{ zoom: 0.5 }}>
              <KeyCard room="204" pose="tilted" blurred />
            </span>
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Flip counter (Still with us?)</h3>
          <span className={styles.paper} style={{ padding: 24, display: 'inline-block' }}>
            <GalleryFlipCounter />
          </span>
        </section>

        <section className={styles.gallerySection}>
          <h3>Buttons (hold one down to see its pressed colour)</h3>
          <div className={styles.inline}>
            <Button onPress={() => undefined}>{t('booking.continue')}</Button>
            <Button variant="secondary" onPress={() => undefined}>{t('booking.notMine')}</Button>
            <span className={styles.paper} style={{ padding: 8 }}>
              <Button variant="secondaryLight" onPress={() => undefined}>{t('changeName.keep')}</Button>
            </span>
            <Button disabled onPress={() => undefined}>{t('common.continue')}</Button>
          </div>
          <div className={styles.inline} style={{ marginTop: 24 }}>
            <IconButton icon="back" label="Back" onPress={() => undefined} />
            <IconButton icon="close" label="Close" onPress={() => undefined} />
            <IconButton icon="plus" label="More" onPress={() => undefined} />
            <IconButton icon="close" tone="darkSubtle" label="Close" onPress={() => undefined} />
            <IconButton icon="close" tone="light" label="Close" onPress={() => undefined} />
            <IconButton icon="thickness" tone="pad" label="Thickness" onPress={() => undefined} />
            <IconButton icon="reset" tone="pad" label="Reset" onPress={() => undefined} />
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Scroll indicator (tap it to hide, tap Show to bring it back)</h3>
          <div className={styles.inline}>
            <ScrollIndicator visible={isIndicatorShown} label="Scroll down" onPress={() => setIndicatorShown(false)} />
            <Button variant="secondary" onPress={() => setIndicatorShown(true)}>Show</Button>
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Text links</h3>
          <div className={styles.inline}>
            <TextLink onPress={() => undefined}>{t('greenOption.no')}</TextLink>
            <TextLink size="sm" onPress={() => undefined}>{t('help.link')}</TextLink>
            <TextLink tone="muted" onPress={() => undefined}>{t('help.link')}</TextLink>
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Text field states</h3>
          <div className={styles.stack}>
            <TextField label="Label" value={empty} onChange={setEmpty} />
            <TextField label="Label" value={value} onChange={setValue} />
            <TextField label="Label" labelSuffix="(Optional)" value="" onChange={() => undefined} />
            <TextField label="Label" value="" onChange={() => undefined} hint="Hint" helper="A little hint can be placed underneath" />
            <TextField label="Label" value="Content" onChange={() => undefined} error="This is an error message" />
            <TextField label="Label" labelSuffix="(Disabled)" value="Content" onChange={() => undefined} disabled />
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Form controls</h3>
          <div className={styles.stack}>
            <ComboBox
              label="Dropdown (type to search)"
              options={countryOptions(locale)}
              value={country}
              onChange={setCountry}
              hint={t('billing.selectCountry')}
              noResults={t('data.noResults')}
            />
            <DateField label="Date field" value={date} onChange={setDate} placeholders={{ day: 'DD', month: 'MM', year: 'YYYY' }} />
            <SegmentedControl
              label="Segmented control"
              options={[{ value: 'a', label: t('billing.myself') }, { value: 'b', label: t('billing.company') }]}
              value={choice}
              onChange={setChoice}
            />
            <SegmentedControl label="Segmented control, error" options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} value={null} onChange={() => undefined} error="Please choose one." />
          </div>
          <div className={styles.inline} style={{ marginTop: 32, gap: 40 }}>
            <Stepper steps={['Billing', 'About you']} current={0} />
            <Stepper steps={['Billing', 'About you']} current={1} />
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Signature pad</h3>
          <SignaturePad
            value={signature}
            onChange={setSignature}
            placeholder="Sign here"
            labels={{ pad: 'Signature', thickness: 'Thickness', reset: 'Reset', ink: { white: 'White', blue: 'Blue', mint: 'Mint', yellow: 'Yellow', lavender: 'Lavender' } }}
          />
        </section>

        <section className={styles.gallerySection}>
          <h3>Languages</h3>
          <div className={styles.inline}>
            {INTRO_PICKS.map((language) => (
              <Flag key={language} language={language} selected={language === 'en'} />
            ))}
          </div>
          <div style={{ width: 246, marginTop: 20 }}>
            <LanguageOption language="de" selected onSelect={() => undefined} />
          </div>
        </section>

        <section className={styles.gallerySection}>
          <h3>Dialog</h3>
          <div className={styles.paper}>
            <BreakdownCard
              rows={[
                { label: 'Already paid', amount: '€456' },
                { label: 'City tax', amount: '€40' },
                { label: 'Remaining to pay', amount: '€40', isTotal: true },
              ]}
            />
          </div>
          <div style={{ marginTop: 24 }}>
            <Button onPress={() => setSheetOpen(true)}>Open info sheet</Button>
          </div>
          <div style={{ marginTop: 24 }}>
            <Button onPress={() => setDialogOpen(true)}>Open confirm dialog</Button>
          </div>
        </section>
      </div>

      <InfoSheet
        open={isSheetOpen}
        title={t('dialog.breakfast.title')}
        message={t('dialog.breakfast.message')}
        buttonLabel={t('dialog.ok')}
        closeLabel={t('common.close')}
        onClose={() => setSheetOpen(false)}
      />
      <ConfirmDialog
        open={isDialogOpen}
        title={t('changeName.title')}
        message={t('changeName.message')}
        cancelLabel={t('changeName.keep')}
        confirmLabel={t('changeName.change')}
        onCancel={() => setDialogOpen(false)}
        onConfirm={() => setDialogOpen(false)}
      />
    </div>
  )
}

/** Counts 15 … 0 and starts again, so the flip can be watched. */
function GalleryFlipCounter() {
  const [value, setValue] = useState(15)
  useEffect(() => {
    const timer = window.setInterval(() => setValue((v) => (v === 0 ? 15 : v - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <FlipCounter value={value} />
}

/** Headline lines rise from their masks, then the parts follow. Replay restarts it. */
function GalleryReveal() {
  const [run, setRun] = useState(0)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
      <div key={run} style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 420 }}>
        <RevealGroup>
          <RevealHeadline as="h2" className={type.headline}>
            {'What name is your booking under?'}
          </RevealHeadline>
          <Reveal as="p" className={type.body}>
            First part
          </Reveal>
          <Reveal as="p" className={type.body}>
            Second part
          </Reveal>
          <Reveal>
            <Button onPress={() => undefined}>Last: the button</Button>
          </Reveal>
        </RevealGroup>
      </div>
      <Button variant="secondary" onPress={() => setRun((n) => n + 1)}>
        Replay
      </Button>
    </div>
  )
}
