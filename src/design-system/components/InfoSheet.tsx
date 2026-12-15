import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { Reveal, RevealGroup, RevealHeadline } from './Reveal'
import styles from './InfoSheet.module.css'

interface InfoSheetProps {
  open: boolean
  title: string
  message: string
  buttonLabel: string
  closeLabel: string
  onClose: () => void
  /** Optional content between message and button, e.g. a BreakdownCard. */
  children?: ReactNode
  testId?: string
}

const sheetMotion = { type: 'spring', stiffness: 380, damping: 40 } as const

/**
 * Light information dialog that slides up over a dimmed screen.
 * Hugs its content; spacing follows Figma. Tap the dim area, the ✕ or the
 * button to close.
 */
export function InfoSheet({ open, title, message, buttonLabel, closeLabel, onClose, children, testId }: InfoSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className={styles.scrim}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            key="sheet"
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-testid={testId}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={sheetMotion}
          >
            <div className={styles.edge} />
            <div className={styles.body}>
              <IconButton icon="close" tone="light" label={closeLabel} onPress={onClose} className={styles.close} testId="info-sheet-close" />
              <RevealGroup>
                <RevealHeadline as="h2" className={styles.title}>
                  {title}
                </RevealHeadline>
                <Reveal as="p" className={styles.message}>
                  {message}
                </Reveal>
                {children && <Reveal className={styles.extra}>{children}</Reveal>}
                <Reveal className={styles.action}>
                  <Button onPress={onClose} testId="info-sheet-ok">
                    {buttonLabel}
                  </Button>
                </Reveal>
              </RevealGroup>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export interface BreakdownRow {
  label: string
  amount: string
  isTotal?: boolean
}

/** White card listing amounts. Figma: the breakdown in "Open balance". */
export function BreakdownCard({ rows }: { rows: readonly BreakdownRow[] }) {
  return (
    <div className={styles.card}>
      {rows.map((row) => (
        <div key={row.label} className={row.isTotal ? styles.total : styles.row}>
          <span>{row.label}</span>
          <span>{row.amount}</span>
        </div>
      ))}
    </div>
  )
}
