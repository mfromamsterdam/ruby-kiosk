import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import {
  SIGNATURE_INKS,
  SIGNATURE_WIDTHS,
  type Signature,
  type SignatureInk,
  type SignatureStroke,
  type SignatureWidth,
} from '../../models/guest'
import { IconButton } from './IconButton'
import styles from './SignaturePad.module.css'

/** Pad size in canvas pixels (Figma: 740 × 526). */
export const PAD = { width: 740, height: 526 } as const

/** Ink colours come from tokens, so the canvas reads them from CSS. */
const INK_TOKEN: Record<SignatureInk, string> = {
  white: '--ink-white',
  blue: '--ink-blue',
  mint: '--ink-mint',
  yellow: '--ink-yellow',
  lavender: '--ink-lavender',
}

interface SignaturePadProps {
  value: Signature
  onChange: (value: Signature) => void
  /** "Sign here, Anna" — shown until the first line is drawn. */
  placeholder: string
  /** Shown instead of the placeholder after "Confirm" with an empty pad. */
  error?: string | null
  labels: {
    pad: string
    thickness: string
    reset: string
    ink: Record<SignatureInk, string>
  }
  testId?: string
}

/**
 * Draw with a finger (or mouse). Figma: "Signature" overlay (9767:5765 / 5854).
 *
 * The signature is stored as lines, not pixels, so changing the colour dots
 * or the thickness repaints what's already drawn. Reset clears it.
 */
export function SignaturePad({ value, onChange, placeholder, error, labels, testId }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  /** The line being drawn right now (not yet in `value`). */
  const live = useRef<{ pointerId: number; points: { x: number; y: number }[] } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  /** A finger is drawing right now: the placeholder fades out as soon as it touches. */
  const [isDrawing, setDrawing] = useState(false)
  const hasLines = value.strokes.length > 0
  const isPlaceholderHidden = hasLines || isDrawing

  // Sharp on a Retina iPad, also when the canvas is scaled.
  const resolution = typeof window === 'undefined' ? 2 : Math.max(2, Math.ceil(window.devicePixelRatio || 1))

  const redraw = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.setTransform(resolution, 0, 0, resolution, 0, 0)
    context.clearRect(0, 0, PAD.width, PAD.height)
    const color = getComputedStyle(canvas).getPropertyValue(INK_TOKEN[value.ink]).trim() || '#ffffff'
    const strokes: SignatureStroke[] = [...value.strokes]
    if (live.current) strokes.push(live.current.points)
    for (const stroke of strokes) drawStroke(context, stroke, color, value.width)
  }

  useLayoutEffect(redraw)

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.round(((event.clientX - rect.left) / rect.width) * PAD.width * 10) / 10,
      y: Math.round(((event.clientY - rect.top) / rect.height) * PAD.height * 10) / 10,
    }
  }

  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (live.current || !event.isPrimary) return // one finger at a time; a resting palm is ignored
    setMenuOpen(false)
    event.currentTarget.setPointerCapture(event.pointerId)
    live.current = { pointerId: event.pointerId, points: [point(event)] }
    setDrawing(true)
    redraw()
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (live.current?.pointerId !== event.pointerId) return
    // Use every touch sample for smooth curves (iPad reports more than one per frame).
    const samples = event.nativeEvent.getCoalescedEvents?.() ?? []
    if (samples.length > 0) {
      const rect = event.currentTarget.getBoundingClientRect()
      for (const sample of samples) {
        live.current.points.push({
          x: ((sample.clientX - rect.left) / rect.width) * PAD.width,
          y: ((sample.clientY - rect.top) / rect.height) * PAD.height,
        })
      }
    } else {
      live.current.points.push(point(event))
    }
    redraw()
  }

  function end(event: PointerEvent<HTMLCanvasElement>) {
    if (live.current?.pointerId !== event.pointerId) return
    const stroke = simplifyStroke(live.current.points)
    live.current = null
    setDrawing(false)
    onChange({ ...value, strokes: [...value.strokes, stroke] })
  }

  // Close the thickness menu when tapping elsewhere.
  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    const timer = window.setTimeout(() => window.addEventListener('pointerdown', close, { once: true }))
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointerdown', close)
    }
  }, [menuOpen])

  return (
    <div className={styles.pad} data-testid={testId} data-strokes={value.strokes.length} data-ink={value.ink} data-width={value.width}>
      <p
        className={`${error ? styles.error : styles.placeholder} ${isPlaceholderHidden ? styles.hiddenText : ''}`}
        aria-hidden={isPlaceholderHidden}
      >
        {error ?? placeholder}
      </p>

      <canvas
        ref={canvasRef}
        className={styles.canvas}
        width={PAD.width * resolution}
        height={PAD.height * resolution}
        aria-label={labels.pad}
        role="img"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        data-testid={testId ? `${testId}-canvas` : undefined}
      />

      <div className={styles.controls}>
        <div className={styles.thickness} onPointerDown={(event) => event.stopPropagation()}>
          <IconButton
            icon="thickness"
            tone="pad"
            label={labels.thickness}
            expanded={menuOpen}
            onPress={() => setMenuOpen((open) => !open)}
            testId={testId ? `${testId}-thickness` : undefined}
          />
          <AnimatePresence>
            {menuOpen && (
              <motion.ul
                className={styles.menu}
                role="listbox"
                aria-label={labels.thickness}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.15 }}
              >
                {SIGNATURE_WIDTHS.map((width) => (
                  <li key={width}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={width === value.width}
                      aria-label={`${width} px`}
                      className={`${styles.menuRow} ${width === value.width ? styles.menuSelected : ''}`}
                      onClick={() => {
                        onChange({ ...value, width })
                        setMenuOpen(false)
                      }}
                      data-testid={testId ? `${testId}-width-${width}` : undefined}
                    >
                      <span className={styles.sample} style={{ height: width }} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <div className={styles.inks} role="radiogroup" aria-label={labels.pad}>
          {SIGNATURE_INKS.map((ink) => (
            <button
              key={ink}
              type="button"
              role="radio"
              aria-checked={ink === value.ink}
              aria-label={labels.ink[ink]}
              className={`${styles.ink} ${ink === value.ink ? styles.inkSelected : ''}`}
              style={{ ['--ink' as string]: `var(${INK_TOKEN[ink]})` }}
              onClick={() => onChange({ ...value, ink })}
              data-testid={testId ? `${testId}-ink-${ink}` : undefined}
            />
          ))}
        </div>

        <IconButton
          icon="reset"
          tone="pad"
          label={labels.reset}
          onPress={() => onChange({ ...value, strokes: [] })}
          testId={testId ? `${testId}-reset` : undefined}
        />
      </div>
    </div>
  )
}

export const emptySignature = (): Signature => ({ strokes: [], ink: 'white', width: DEFAULT_WIDTH })

const DEFAULT_WIDTH: SignatureWidth = 4

/** Smooth line through the points (curves through the midpoints). */
function drawStroke(context: CanvasRenderingContext2D, stroke: SignatureStroke, color: string, width: number) {
  const first = stroke[0]
  if (!first) return
  context.strokeStyle = color
  context.fillStyle = color
  context.lineWidth = width
  context.lineCap = 'round'
  context.lineJoin = 'round'
  if (stroke.length === 1) {
    // A tap: a dot.
    context.beginPath()
    context.arc(first.x, first.y, Math.max(width, 2) / 2, 0, Math.PI * 2)
    context.fill()
    return
  }
  context.beginPath()
  context.moveTo(first.x, first.y)
  for (let i = 1; i < stroke.length - 1; i++) {
    const current = stroke[i]!
    const next = stroke[i + 1]!
    context.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2)
  }
  const last = stroke[stroke.length - 1]!
  context.lineTo(last.x, last.y)
  context.stroke()
}

/** Drop points closer than half a pixel and round to 0.1 px: smaller data, same line. */
function simplifyStroke(points: readonly { x: number; y: number }[]): SignatureStroke {
  const result: { x: number; y: number }[] = []
  for (const p of points) {
    const previous = result[result.length - 1]
    if (previous && Math.hypot(p.x - previous.x, p.y - previous.y) < 0.5) continue
    result.push({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 })
  }
  return result
}
