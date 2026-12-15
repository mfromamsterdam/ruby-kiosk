import { motion, type Variants } from 'motion/react'
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from './Reveal.module.css'

/*
 * Stagger reveal (after motion.dev/ui "Stagger reveal"): when a screen or sheet appears,
 * its headline rises in line by line from behind a mask, then the other parts follow
 * one after the other in the order they appear on the screen (top to bottom, buttons last).
 * Plays every time a screen or sheet opens, also when going back (Mark, 2026-12-15).
 *
 * How to use:
 *   <RevealGroup>                        around a screen's or sheet's content (adds no box)
 *     <RevealHeadline as="h1">…</…>      the title, split into lines automatically
 *     <Reveal className=…>…</Reveal>     any other part; keeps its own class and position
 *
 * Parts move with the CSS `translate` property, so their own `transform` (centring,
 * rotation) is left alone. The timings are below (Motion needs them as numbers).
 */

/** Seconds, pixels and easing of the reveal: about 1.5 s from first line to last part has settled. */
const TIMING = {
  start: 0.15, // headline: after the screen starts fading in
  follow: 0.35, // first part after the headline starts
  stagger: 0.09, // between parts
  line: 1.1, // one headline line rising
  lineStagger: 0.12,
  item: 1.0, // one part rising and fading in
  fade: 0.7, // the fade of a part is a bit shorter than its rise, so it never looks washed out
  rise: 20, // px a part rises
  lineStart: '110%', // a title line starts just below its mask (≈ 80 px for screen titles, 62 px for sheets)
  lineFade: 0.5, // the line fades in during the first part of its rise
  // A long, soft landing ("expo out"): quick start, then gliding into place.
  ease: [0.16, 1, 0.3, 1] as const,
  // Leaving (the reverse): lines rise out behind their mask, the top line first.
  lineOut: 0.6,
  lineOutStagger: 0.07,
  lineEnd: '-110%',
  easeOut: [0.7, 0, 0.84, 0] as const, // "expo in": slow start, then away
}

/** Start times of one headline line (seconds), so lines that mount late still wait their turn. */
interface LineTiming {
  in: number
  out: number
}

const line: Variants = {
  hidden: { y: TIMING.lineStart, opacity: 0 },
  shown: (timing: LineTiming) => ({
    y: '0%',
    opacity: 1,
    transition: {
      default: { duration: TIMING.line, ease: TIMING.ease, delay: timing.in },
      opacity: { duration: TIMING.lineFade, ease: 'easeOut', delay: timing.in },
    },
  }),
  gone: (timing: LineTiming) => ({
    y: TIMING.lineEnd,
    opacity: 0,
    transition: {
      default: { duration: TIMING.lineOut, ease: TIMING.easeOut, delay: timing.out },
      opacity: { duration: TIMING.lineOut, ease: 'easeIn', delay: timing.out },
    },
  }),
}

const item: Variants = {
  hidden: { opacity: 0, '--reveal-y': `${TIMING.rise}px` },
  shown: {
    opacity: 1,
    '--reveal-y': '0px',
    transition: {
      default: { duration: TIMING.item, ease: TIMING.ease },
      opacity: { duration: TIMING.fade, ease: 'easeOut' },
    },
  },
}

/** The element types a Reveal can render as. */
const TAGS = {
  div: motion.div,
  span: motion.span,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  section: motion.section,
} as const
type Tag = keyof typeof TAGS

interface RevealGroupProps {
  children: ReactNode
  /** Seconds between parts; lower for long lists (e.g. the 15 languages). */
  stagger?: number
  /** Seconds before the first part (after the headline has started). */
  delay?: number
}

/** Starts a reveal for everything inside. Renders no box of its own. */
export function RevealGroup({ children, stagger = TIMING.stagger, delay = TIMING.follow }: RevealGroupProps) {
  const group: Variants = {
    hidden: {},
    shown: { transition: { delayChildren: delay, staggerChildren: stagger } },
  }
  return (
    <motion.div className={styles.group} variants={group} initial="hidden" animate="shown">
      {children}
    </motion.div>
  )
}

interface RevealProps {
  children?: ReactNode
  as?: Tag
  className?: string
  style?: CSSProperties
  testId?: string
  'aria-hidden'?: boolean | 'true' | 'false'
  role?: string
}

/** One part that rises and fades in on its turn. */
export function Reveal({ children, as = 'div', className, style, testId, ...rest }: RevealProps) {
  const Component = TAGS[as]
  // Once in place the part drops its `translate`, so it no longer forms its own layer
  // (an open dropdown list must still be able to cover the parts below it).
  const [isRevealed, setRevealed] = useState(false)
  return (
    <Component
      className={className ? `${styles.item} ${className}` : styles.item}
      style={style}
      variants={item}
      onAnimationComplete={(definition) => {
        if (definition === 'shown') setRevealed(true)
      }}
      data-revealed={isRevealed ? '' : undefined}
      data-testid={testId}
      {...rest}
    >
      {children}
    </Component>
  )
}

interface RevealHeadlineProps {
  /** Plain text; "\n" forces a line break, other breaks come from the width. */
  children: string
  as?: Tag
  className?: string
  /** Seconds before the first line rises. Later when parts sit above the headline. */
  delay?: number
  /** Let the headline go: its lines rise out behind their masks (the reveal in reverse). */
  leaving?: boolean
  testId?: string
}

/**
 * A headline whose lines rise one by one from behind their own mask. The text is
 * measured once it is laid out (and again when it changes, e.g. another language),
 * so the lines match exactly how the text wraps.
 */
export function RevealHeadline({
  children: text,
  as = 'h1',
  className,
  delay = TIMING.start,
  leaving = false,
  testId,
}: RevealHeadlineProps) {
  const Component = TAGS[as]
  const measureRef = useRef<HTMLSpanElement>(null)
  const [lines, setLines] = useState<{ text: string; words: string[] } | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const box = measureRef.current
      if (!box) return
      const result: string[][] = []
      let lastTop = Number.NaN
      for (const node of box.children) {
        if (node.tagName === 'BR') {
          lastTop = Number.NaN
          continue
        }
        const top = (node as HTMLElement).offsetTop
        if (top !== lastTop || result.length === 0) result.push([])
        result[result.length - 1]!.push(node.textContent ?? '')
        lastTop = top
      }
      setLines({ text, words: result.map((words) => words.join(' ')) })
    }
    measure()
  }, [text])

  const measured = lines?.text === text ? lines.words : null

  return (
    // The headline runs its own timeline: its lines only exist once measured, so it starts then.
    <Component
      className={className}
      initial="hidden"
      animate={leaving ? 'gone' : measured ? 'shown' : 'hidden'}
      data-leaving={leaving || undefined}
      aria-hidden={leaving || undefined}
      aria-label={text}
      data-testid={testId}
    >
      {measured ? (
        measured.map((words, i) => (
          <Fragment key={`${text}-${i}`}>
            {/* A space between lines keeps the text readable as one sentence (copy, tests). */}
            {i > 0 && ' '}
            <HeadlineLine timing={{ in: delay + i * TIMING.lineStagger, out: i * TIMING.lineOutStagger }}>{words}</HeadlineLine>
          </Fragment>
        ))
      ) : (
        // First pass: the words as laid out, only to find where the lines break.
        <span ref={measureRef} className={styles.measure} aria-hidden="true">
          {text.split('\n').flatMap((part, p) => [
            ...(p > 0 ? [<br key={`br-${p}`} />] : []),
            ...part
              .split(' ')
              .filter(Boolean)
              .flatMap((word, w) => [
                <span key={`${p}-${w}`} className={styles.word}>
                  {word}
                </span>,
                ' ',
              ]),
          ])}
        </span>
      )}
    </Component>
  )
}

/**
 * One title line rising from behind its mask. The mask only clips while the line moves,
 * tight at the bottom of the line, so the line needs little travel. Once it has landed the
 * mask lets go, so letters that reach outside the line height are never cut off.
 */
function HeadlineLine({ children, timing }: { children: string; timing: LineTiming }) {
  const [hasLanded, setLanded] = useState(false)
  return (
    <span className={styles.mask} data-landed={hasLanded ? '' : undefined} aria-hidden="true">
      <motion.span
        className={styles.line}
        variants={line}
        custom={timing}
        onAnimationComplete={(definition) => {
          if (definition === 'shown') setLanded(true)
        }}
      >
        {children}
      </motion.span>
    </span>
  )
}
