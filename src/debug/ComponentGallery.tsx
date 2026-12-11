import { useState } from 'react'
import { BreakdownCard, Button, Flag, IconButton, InfoSheet, LanguageOption, TextField } from '../design-system/components'
import type from '../design-system/typography.module.css'
import { INTRO_PICKS } from '../i18n/languages'
import { useT } from '../i18n/useT'
import styles from './Debug.module.css'

const COLORS = [
  'neutral-0', 'neutral-200', 'neutral-300', 'neutral-400', 'neutral-500',
  'neutral-600', 'neutral-700', 'neutral-800', 'neutral-900', 'neutral-1000',
  'yellow-500', 'paper-0', 'red-500',
]

const TEXT_STYLES = ['display', 'heading', 'headline', 'sheetTitle', 'title', 'body', 'bodyStrong', 'button', 'label', 'caption'] as const

/**
 * The design system on one page, in the current language. Open it from the
 * demo panel to review components on the actual iPad. Add new components here.
 */
export function ComponentGallery({ onClose }: { onClose: () => void }) {
  const t = useT()
  const [value, setValue] = useState('Toonen')
  const [empty, setEmpty] = useState('')
  const [isSheetOpen, setSheetOpen] = useState(false)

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
          <h3>Buttons (tap to see the roll)</h3>
          <div className={styles.inline}>
            <Button onPress={() => undefined}>{t('booking.continue')}</Button>
            <Button variant="secondary" onPress={() => undefined}>{t('booking.notMine')}</Button>
            <Button disabled onPress={() => undefined}>{t('common.continue')}</Button>
          </div>
          <div className={styles.inline} style={{ marginTop: 24 }}>
            <IconButton icon="back" label="Back" onPress={() => undefined} />
            <IconButton icon="close" label="Close" onPress={() => undefined} />
            <IconButton icon="plus" label="More" onPress={() => undefined} />
            <IconButton icon="close" tone="darkSubtle" label="Close" onPress={() => undefined} />
            <IconButton icon="close" tone="light" label="Close" onPress={() => undefined} />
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
    </div>
  )
}
