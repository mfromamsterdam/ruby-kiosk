import { AnimatePresence, motion } from 'motion/react'
import { useIdle } from '../../app/idleStore'
import { Button } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import styles from './IdleWarning.module.css'

/** Shown after a minute without touches. Any touch dismisses it. */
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
          role="alertdialog"
          aria-label={t('idle.title')}
        >
          <div className={styles.panel}>
            <span className={styles.count}>{secondsRemaining}</span>
            <h2 className={styles.title}>{t('idle.title')}</h2>
            <p className={styles.message}>{t('idle.message')}</p>
            <Button onPress={registerActivity}>{t('idle.stay')}</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
