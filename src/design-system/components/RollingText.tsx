import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import styles from './RollingText.module.css'
import { ROLL, rollDuration, rollStagger } from './rollTiming'

interface RollingTextProps {
  text: string
  /** Change this number to play the roll once. */
  trigger: number
}

/**
 * A label whose letters roll up once, one after another: each letter slides
 * out of view while the same letter slides in from below.
 * The pressed state of buttons (Figma loader).
 * Purely visual: the surrounding control provides the accessible name.
 */
export function RollingText({ text, trigger }: RollingTextProps) {
  const [isRolling, setRolling] = useState(false)
  const letters = Array.from(text)
  const stagger = rollStagger(letters.length)

  useEffect(() => {
    if (trigger === 0) return
    setRolling(true)
    // Every letter now shows its identical copy; jump back without animation.
    const timer = window.setTimeout(() => setRolling(false), rollDuration(text) * 1000 + 30)
    return () => window.clearTimeout(timer)
  }, [trigger, text])

  return (
    <span className={styles.root} aria-hidden="true">
      {letters.map((letter, index) => (
        <span key={index} className={styles.letter}>
          <motion.span
            className={styles.stack}
            initial={false}
            animate={{ y: isRolling ? '-50%' : '0%' }}
            transition={
              isRolling
                ? { duration: ROLL.letterDuration, delay: index * stagger, ease: 'easeInOut' }
                : { duration: 0 }
            }
          >
            <span>{letter}</span>
            <span>{letter}</span>
          </motion.span>
        </span>
      ))}
    </span>
  )
}
