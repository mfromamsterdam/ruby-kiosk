import { InfoSheet } from '../../design-system/components'
import { useT } from '../../i18n/useT'

/**
 * "I need help": tells the guest a host at the counter can help.
 * Figma: Payment, help overlay (9775:6971). Used on Payment and Room key.
 */
export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  return (
    <InfoSheet
      open={open}
      title={t('help.title')}
      message={t('help.message')}
      buttonLabel={t('dialog.ok')}
      closeLabel={t('common.close')}
      onClose={onClose}
      testId="help-sheet"
    />
  )
}
