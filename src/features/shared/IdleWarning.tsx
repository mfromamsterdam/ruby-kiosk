import { AnimatePresence, motion } from 'motion/react'
import { useIdle } from '../../app/idleStore'
import { Button, Reveal, RevealGroup, RevealHeadline } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import { FlipCounter } from './FlipCounter'
import styles from './IdleWarning.module.css'

/**
 * "Still with us?" (Figma 9800:11260). After a minute without touches a paper panel
 * with a flip-card countdown (15 … 0) slides in. Any touch dismisses it; at 0 the
 * check-in ends and the screensaver comes back (idleStore decides when).
 */
export function IdleWarning() {
  const t = useT()
  const { isWarningVisible, secondsRemaining, registerActivity } = useIdle()

  return (
    <AnimatePresence>
      {isWarningVisible && (
        <motion.div
          className={styles.scrim}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="alertdialog"
          aria-label={t('idle.title')}
          data-testid="idle-warning"
        >
          <motion.div
            className={styles.panel}
            initial={{ y: 24 }}
            animate={{ y: 0 }}
            exit={{ y: 24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.edgeTop} />
            <div className={styles.body}>
              {/* The card sits above the title, so the parts start early enough to come first. */}
              <RevealGroup delay={0.1}>
                <Reveal>
                  <FlipCounter value={secondsRemaining} testId="idle-count" />
                </Reveal>
                <div className={styles.content}>
                  <div className={styles.text}>
                    <RevealHeadline as="h2" className={styles.title}>
                      {t('idle.title')}
                    </RevealHeadline>
                    <Reveal as="p" className={styles.message}>
                      {t('idle.message')}
                    </Reveal>
                  </div>
                  <Reveal>
                    <Button onPress={registerActivity} testId="idle-stay">
                      {t('idle.stay')}
                    </Button>
                  </Reveal>
                </div>
              </RevealGroup>
            </div>
            <span className={styles.edgeBottom} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
