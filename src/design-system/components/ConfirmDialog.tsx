import { AnimatePresence, motion } from 'motion/react'
import { Button } from './Button'
import { Reveal, RevealGroup, RevealHeadline } from './Reveal'
import styles from './ConfirmDialog.module.css'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  /** The safe choice, left, outlined. Also what tapping the dim area does. */
  cancelLabel: string
  /** The choice that changes something, right, yellow. */
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  testId?: string
}

/**
 * Light card in the middle of a dimmed screen asking the guest to confirm.
 * Figma: "Change guest's name?" (9767:4668).
 */
export function ConfirmDialog({ open, title, message, cancelLabel, confirmLabel, onCancel, onConfirm, testId }: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="dialog"
          className={styles.layer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className={styles.scrim} onClick={onCancel} />
          <motion.div
            className={styles.card}
            role="alertdialog"
            aria-modal="true"
            aria-label={title}
            data-testid={testId}
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: 6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <span className={`${styles.edge} ${styles.edgeTop}`} aria-hidden="true" />
            <div className={styles.body}>
              <RevealGroup>
                <RevealHeadline as="h2" className={styles.title}>
                  {title}
                </RevealHeadline>
                <Reveal as="p" className={styles.message}>
                  {message}
                </Reveal>
                <Reveal className={styles.actions}>
                  <Button variant="secondaryLight" onPress={onCancel} testId={testId ? `${testId}-cancel` : undefined}>
                  {cancelLabel}
                </Button>
                <Button onPress={onConfirm} testId={testId ? `${testId}-confirm` : undefined}>
                  {confirmLabel}
                </Button>
                </Reveal>
              </RevealGroup>
            </div>
            <span className={`${styles.edge} ${styles.edgeBottom}`} aria-hidden="true" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
