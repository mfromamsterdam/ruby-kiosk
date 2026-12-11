import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import rubyLogo from '../assets/images/intro/ruby-logo.svg'
import { Flag, IconButton } from '../design-system/components'
import { Bell3D } from '../features/intro/bell3d/Bell3D'
import { HybridBell } from '../features/intro/bell3d/HybridBell'
import {
  DEFAULT_SETTINGS,
  SETTING_RANGES,
  settingsFromHash,
  settingsToHash,
  type BellSettings,
} from '../features/intro/bell3d/settings'
import intro from '../features/intro/IntroScreen.module.css'
import { LanguagePickers } from '../features/shared/LanguagePickers'
import { useLanguage } from '../i18n/languageStore'
import { INTRO_PICKS, NATIVE_NAMES } from '../i18n/languages'
import { useT } from '../i18n/useT'
import styles from './BellLab.module.css'

/**
 * The Intro screen with the 3D bell, on its own page. Tap the bell (or the
 * background) to ring; it shows where the check-in would start instead of
 * starting it. "Tune" opens sliders; the values are kept in the page link,
 * so a link can be sent to say "this one".
 */
export function BellLab() {
  const t = useT()
  const { language, select, openSheet } = useLanguage()
  const [settings, setSettings] = useState<BellSettings>(() => settingsFromHash(window.location.hash))
  const [tuning, setTuning] = useState(false)
  const [ringing, setRinging] = useState(false)
  const [notice, setNotice] = useState(false)
  const timers = useRef<number[]>([])

  // Keep the link up to date, so it can be shared or saved as a Home Screen app.
  useEffect(() => {
    const hash = settingsToHash(settings)
    window.history.replaceState(null, '', `${window.location.pathname}${hash}`)
  }, [settings])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  function ring() {
    setRinging(true)
    setNotice(true)
    timers.current.push(window.setTimeout(() => setRinging(false), 1000))
    timers.current.push(window.setTimeout(() => setNotice(false), 1600))
  }

  return (
    <section className={styles.screen} data-testid="bell-lab">
      <button type="button" className={intro.startArea} onClick={ring} aria-label={t('intro.hint')} />

      <div className={intro.logo}>
        <img src={rubyLogo} alt="" draggable={false} />
      </div>
      <h1 className={`${intro.title} ${styles.title}`}>{t('intro.title')}</h1>

      {settings.hybrid >= 1 ? (
        <HybridBell settings={settings} onTap={ring} label={t('intro.press')} ringing={ringing} />
      ) : (
        <Bell3D settings={settings} onTap={ring} label={t('intro.press')} ringing={ringing} />
      )}

      <div className={intro.languages}>
        {INTRO_PICKS.map((option) => (
          <button
            key={option}
            type="button"
            className={intro.flagButton}
            onClick={() => select(option)}
            aria-label={NATIVE_NAMES[option]}
            aria-pressed={option === language}
          >
            <Flag language={option} selected={option === language} />
          </button>
        ))}
        <span className={intro.more}>
          <IconButton icon="plus" label={t('language.other')} onPress={openSheet} />
        </span>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.p
            className={styles.notice}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            data-testid="bell-lab-rang"
          >
            Ding! (the check-in would start here)
          </motion.p>
        )}
      </AnimatePresence>

      <button type="button" className={styles.tuneButton} onClick={() => setTuning((open) => !open)} data-testid="bell-lab-tune">
        {tuning ? 'Done' : 'Tune'}
      </button>

      {tuning && (
        <div className={`${styles.panel} scrollable`} data-testid="bell-lab-panel">
          {SETTING_RANGES.map((range) => (
            <label key={range.key} className={styles.setting}>
              <span className={styles.settingName}>
                {range.label}
                <strong>{settings[range.key]}</strong>
              </span>
              <input
                type="range"
                min={range.min}
                max={range.max}
                step={range.step}
                value={settings[range.key]}
                onChange={(event) => setSettings({ ...settings, [range.key]: Number(event.target.value) })}
                data-testid={`bell-lab-${range.key}`}
              />
            </label>
          ))}
          <div className={styles.panelActions}>
            <button type="button" className={styles.panelButton} onClick={() => setSettings(DEFAULT_SETTINGS)}>
              Reset all
            </button>
          </div>
          <p className={styles.panelNote}>These values are saved in the page link. Send me the link to keep a version.</p>
        </div>
      )}

      <LanguagePickers />
    </section>
  )
}
