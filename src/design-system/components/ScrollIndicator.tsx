import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import styles from './ScrollIndicator.module.css'
import { BackIcon } from './icons'

/** Easing from the Figma prototype "Scroll up and down". */
const EASE_PROTOTYPE = [0.568, 0.013, 0.459, 1.003] as const
const EASE_IN_OUT = [0.5, 0, 0.5, 1] as const

interface ScrollIndicatorProps {
  /** Shown while the main button is out of view. */
  visible: boolean
  label: string
  onPress: () => void
  testId?: string
  className?: string
  style?: CSSProperties
}

/**
 * Round "there's more below" button with a down arrow.
 * Figma: "Scroll up and down" (9767:2192).
 * - Hiding: the circle shrinks to 24 px and fades (300 ms), the arrow fades out (200 ms).
 * - Showing: the circle grows back and fades in (400 ms), and a fresh arrow rolls in from the top.
 */
export function ScrollIndicator({ visible, label, onPress, testId, className, style }: ScrollIndicatorProps) {
  // Every time the indicator appears, a new arrow rolls in (like the letter roll on buttons).
  const [arrowKey, setArrowKey] = useState(0)
  const wasVisible = useRef(visible)
  useEffect(() => {
    if (visible && !wasVisible.current) setArrowKey((key) => key + 1)
    wasVisible.current = visible
  }, [visible])

  return (
    <button
      type="button"
      className={`${styles.indicator} ${className ?? ''}`}
      aria-label={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={onPress}
      style={{ ...style, pointerEvents: visible ? 'auto' : 'none' }}
      data-testid={testId}
      data-visible={visible}
    >
      <motion.span
        className={styles.circle}
        initial={false}
        animate={visible ? { scale: 1, opacity: 1 } : { scale: 24 / 50, opacity: 0 }}
        transition={
          visible
            ? { duration: 0.4, ease: EASE_PROTOTYPE }
            : { duration: 0.3, ease: EASE_IN_OUT }
        }
      />
      <motion.span
        className={styles.arrowClip}
        initial={false}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={visible ? { duration: 0.4, ease: EASE_IN_OUT } : { duration: 0.2, ease: EASE_IN_OUT }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={arrowKey}
            className={styles.arrow}
            initial={{ y: -30 }}
            animate={{ y: 0 }}
            exit={{ y: 30 }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASE_PROTOTYPE }}
          >
            <BackIcon />
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  )
}
