import cardImage from '../../assets/images/room-key/key-card.webp'
import { useT } from '../../i18n/useT'
import styles from './KeyCard.module.css'

interface KeyCardProps {
  /** The room number printed on the card. */
  room: string
  /**
   * How the card lies, both straight from Figma:
   * - 'tilted': flat on the table, "Need another room key?" (9830:12245)
   * - 'held': held up by the paw, "Your key is ready" (9830:12164)
   */
  pose: 'tilted' | 'held'
  /** Hide the number behind a blur ("Need another room key?"). */
  blurred?: boolean
  className?: string
  testId?: string
}

/**
 * The printed key card: a rendered card picture with the room number and its label
 * laid on top in Figma's 3D tilt, so any room number fits the card's perspective.
 * The box is as big as Figma's group; place it with `className` (left/top).
 */
export function KeyCard({ room, pose, blurred = false, className, testId }: KeyCardProps) {
  const t = useT()
  return (
    <div
      className={`${styles.card} ${styles[pose] ?? ''} ${className ?? ''}`}
      data-testid={testId}
      role="img"
      aria-label={blurred ? t('keyCard.roomNumber') : `${t('keyCard.roomNumber')} ${room}`}
    >
      <div className={styles.frame}>
        <div className={styles.surface}>
          <div className={styles.picture}>
            <span>
              <img src={cardImage} alt="" draggable={false} />
            </span>
          </div>
          <div className={styles.number} data-blurred={blurred || undefined}>
            <span>
              <span className={styles.numberText}>{room}</span>
            </span>
          </div>
          <div className={styles.label}>
            <span>
              <span className={styles.labelText}>{t('keyCard.roomNumber')}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
