import { AnimatePresence, motion } from 'motion/react'
import { Button, IconButton, SignaturePad, Reveal, RevealGroup, RevealHeadline } from '../../design-system/components'
import { useT } from '../../i18n/useT'
import type { Signature } from '../../models/guest'
import styles from './SignatureSheet.module.css'

interface SignatureSheetProps {
  open: boolean
  /** The guest's first name: "Signature from Anna". */
  name: string
  value: Signature
  onChange: (value: Signature) => void
  /** Shown in the pad after Confirm with nothing drawn. */
  showEmptyError: boolean
  onClose: () => void
  onSubmit: () => void
}

/**
 * Dark sheet over "A little about you" where the guest signs.
 * Figma: 9767:5765 (empty) / 9767:5854 (signed).
 */
export function SignatureSheet({ open, name, value, onChange, showEmptyError, onClose, onSubmit }: SignatureSheetProps) {
  const t = useT()
  return (
    <AnimatePresence>
      {open && (
        <div className={styles.layer} key="signature">
          <motion.div
            className={styles.scrim}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-label={t('signature.title', { name })}
            data-testid="signature-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
          >
            <div className={styles.edge} />
            <div className={styles.body}>
              <IconButton icon="close" tone="darkSubtle" label={t('common.close')} onPress={onClose} className={styles.close} testId="signature-close" />
              <RevealGroup>
                <RevealHeadline as="h2" className={styles.title}>
                  {t('signature.title', { name })}
                </RevealHeadline>
                <Reveal className={styles.pad}>
                  <SignaturePad
                    value={value}
                    onChange={onChange}
                    placeholder={t('signature.placeholder', { name })}
                    error={showEmptyError ? t('signature.empty') : null}
                    labels={{
                      pad: t('signature.pad'),
                      thickness: t('signature.thickness'),
                      reset: t('signature.reset'),
                      ink: {
                        white: t('signature.ink.white'),
                        blue: t('signature.ink.blue'),
                        mint: t('signature.ink.mint'),
                        yellow: t('signature.ink.yellow'),
                        lavender: t('signature.ink.lavender'),
                      },
                    }}
                    testId="signature-pad"
                  />
                </Reveal>
                <Reveal as="p" className={styles.note}>
                  {t('signature.confirmNote')}
                </Reveal>
                <Reveal className={styles.action}>
                  <Button onPress={onSubmit} testId="signature-submit">
                    {t('signature.submit')}
                  </Button>
                </Reveal>
              </RevealGroup>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
