import { AnimatePresence, motion } from 'motion/react'
import { CircleIcon, IconButton, LanguageOption, Reveal, RevealGroup } from '../../design-system/components'
import { useLanguage } from '../../i18n/languageStore'
import { LANGUAGES, quickPicks } from '../../i18n/languages'
import { useT } from '../../i18n/useT'
import styles from './LanguagePickers.module.css'

const sheetMotion = { type: 'spring', stiffness: 380, damping: 40 } as const

/**
 * The full language sheet (all 15 languages) and the compact top-bar menu.
 * Rendered once at app level, over whichever screen is showing.
 */
export function LanguagePickers() {
  const t = useT()
  const { language, isMenuOpen, isSheetOpen, select, showAll, dismiss } = useLanguage()

  return (
    <AnimatePresence>
      {(isMenuOpen || isSheetOpen) && (
        <motion.div
          key="scrim"
          className={styles.scrim}
          onClick={dismiss}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        />
      )}

      {isMenuOpen && (
        <motion.div
          key="menu"
          className={styles.menu}
          role="dialog"
          aria-label={t('language.title')}
          data-testid="language-menu"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
        >
          <div className={styles.menuEdge} />
          <div className={styles.menuBody}>
            <RevealGroup stagger={0.05} delay={0.05}>
              {quickPicks(language).map((option) => (
                <Reveal key={option}>
                  <LanguageOption
                    language={option}
                    selected={option === language}
                    onSelect={() => select(option)}
                    highlight={false}
                    height={70}
                    inset={27}
                  />
                </Reveal>
              ))}
              <Reveal>
                <button type="button" className={styles.other} onClick={showAll} data-testid="language-menu-other">
                  <CircleIcon icon="plus" />
                  <span className={styles.otherLabel}>{t('language.other')}</span>
                </button>
              </Reveal>
            </RevealGroup>
          </div>
          <div className={styles.menuEdgeBottom} />
        </motion.div>
      )}

      {isSheetOpen && (
        <motion.div
          key="sheet"
          className={styles.sheet}
          role="dialog"
          aria-label={t('language.title')}
          data-testid="language-sheet"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={sheetMotion}
        >
          <div className={styles.sheetEdge} />
          <div className={styles.sheetBody}>
            <div className={styles.grid}>
              {/* 15 languages: a quicker stagger, so the last one isn't kept waiting. */}
              <RevealGroup stagger={0.035} delay={0.2}>
                {LANGUAGES.map((option) => (
                  <Reveal key={option}>
                    <LanguageOption language={option} selected={option === language} onSelect={() => select(option)} />
                  </Reveal>
                ))}
              </RevealGroup>
            </div>
            <IconButton icon="close" tone="darkSubtle" label={t('common.close')} onPress={dismiss} className={styles.sheetClose} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
