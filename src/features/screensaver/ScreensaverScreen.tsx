import { useEffect, useRef, type CSSProperties } from 'react'
import astronaut from '../../assets/images/screensaver/astronaut.webp'
import disco from '../../assets/images/screensaver/disco.webp'
import lamp from '../../assets/images/screensaver/lamp.webp'
import radio from '../../assets/images/screensaver/radio.webp'
import { useT } from '../../i18n/useT'
import { useJourney } from '../../journey/journeyStore'
import { LogoPen } from './handwriting'
import styles from './ScreensaverScreen.module.css'
import { BUTTON_PATH, CHECK_IN, LOGO_PATHS, LOGO_PEN_PATHS, TOUCH_ME } from './screensaverArt'

type ItemName = 'disco' | 'astronaut' | 'lamp' | 'radio'

interface Item {
  src: string
  /** Behind the button or in front of it, as in the design. */
  layer: 'back' | 'front'
  /** Centre, size and tilt on the 820 × 1180 canvas (Figma). */
  cx: number
  cy: number
  w: number
  h: number
  rotate: number
  /** Where it drifts in from while fading in. */
  fromX: number
  fromY: number
}

const ITEMS: Record<ItemName, Item> = {
  disco: { src: disco, layer: 'back', cx: 8, cy: 315, w: 958, h: 958, rotate: 0, fromX: -70, fromY: -30 },
  astronaut: { src: astronaut, layer: 'back', cx: 175.55, cy: 419.81, w: 1262.864, h: 1263.511, rotate: 10.56, fromX: -70, fromY: -20 },
  lamp: { src: lamp, layer: 'front', cx: 744.46, cy: 694.5, w: 727, h: 1091, rotate: 9.17, fromX: 70, fromY: -10 },
  radio: { src: radio, layer: 'front', cx: 669.97, cy: 1073.5, w: 960.39, h: 640.26, rotate: 5.11, fromX: 40, fromY: 70 },
}
const NAMES = Object.keys(ITEMS) as ItemName[]

/** The four Figma screens as a loop; one illustration changes per scene, and the button colour follows. */
const SCENES: { show: ItemName[]; color: string }[] = [
  { show: ['disco', 'lamp'], color: 'var(--purple-500)' },
  { show: ['astronaut', 'lamp'], color: 'var(--yellow-500)' },
  { show: ['astronaut', 'radio'], color: 'var(--green-500)' },
  { show: ['disco', 'radio'], color: 'var(--blue-500)' },
]
/** CSS-module class names toggled directly on elements by the animation loop. */
const ON = styles.on ?? ''
const IN = styles.in ?? ''
const OUT = styles.out ?? ''
const ROLLING = styles.rolling ?? ''

const SCENE_MS = 8000
/** "Touch me" ↔ "Check in" flips twice per scene, exactly 4 s apart, so both words show equally long. */
const FLIPS_MS = [3200, 7200]
const LETTER_STAGGER_MS = 55
/** The logo rewrites itself in the purple and green scenes. */
const LOGO_SCENES = [0, 2]
const LOGO_AT_MS = 3000

/**
 * The attract loop before the bell screen. Illustrations float and cross-fade one at a
 * time, the scalloped button turns slowly and changes colour, "Touch me" rolls over to
 * "Check in", and the Ruby logo writes itself. A tap anywhere opens the bell screen.
 * Ported from Mark's "Ruby screensaver prototype".
 */
export function ScreensaverScreen() {
  const t = useT()
  const advance = useJourney((s) => s.advance)
  const rootRef = useRef<HTMLButtonElement>(null)
  const buttonRef = useRef<SVGPathElement>(null)
  const penRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const button = buttonRef.current
    const penGroup = penRef.current
    if (!root || !button || !penGroup) return

    const items = NAMES.map((name, i) => ({
      name,
      fade: root.querySelector<HTMLElement>(`[data-item="${name}"] .${styles.fade}`)!,
      float: root.querySelector<HTMLElement>(`[data-item="${name}"] .${styles.float}`)!,
      img: root.querySelector<HTMLImageElement>(`[data-item="${name}"] img`)!,
      phase: i * 2.37 + 0.6,
    }))
    const words = [0, 1].map((w) => [...root.querySelectorAll<HTMLElement>(`[data-word="${w}"] .${styles.letter}`)])
    const pen = new LogoPen([...penGroup.querySelectorAll('path')])
    const timers: number[] = []
    let frame = 0
    let scene = 0
    let shownWord = 0
    let stopped = false

    function show(index: number) {
      const { show: visible, color } = SCENES[index]!
      for (const item of items) item.fade.classList.toggle(ON, visible.includes(item.name))
      button!.style.fill = color
    }

    // Each letter of the showing word rolls up and out while the same letter of the other word rolls up from below.
    function flip() {
      const out = words[shownWord] ?? []
      const into = words[1 - shownWord] ?? []
      out.forEach((letter, i) => {
        letter.style.setProperty('--delay', `${i * LETTER_STAGGER_MS}ms`)
        letter.classList.add(ROLLING, OUT)
        letter.classList.remove(IN)
      })
      into.forEach((letter, i) => {
        letter.style.setProperty('--delay', `${i * LETTER_STAGGER_MS}ms`)
        letter.classList.add(ROLLING, IN)
      })
      shownWord = 1 - shownWord
      // Park the old word below again, unseen.
      timers.push(window.setTimeout(() => out.forEach((letter) => letter.classList.remove(ROLLING, OUT)), 1300))
    }

    function sceneTimeline() {
      for (const at of FLIPS_MS) timers.push(window.setTimeout(flip, at))
      if (LOGO_SCENES.includes(scene)) timers.push(window.setTimeout(() => pen.rewrite(), LOGO_AT_MS))
    }

    // Floating in space: layered slow sines per item, out of phase. About ±30 px drift, ±4° sway, a light breathing scale.
    const t0 = performance.now()
    function float(now: number) {
      const s = (now - t0) / 1000
      for (const { float, phase: p } of items) {
        const x = Math.sin(s * 0.42 + p) * 20 + Math.sin(s * 0.17 + p * 1.9) * 10
        const y = Math.cos(s * 0.36 + p * 1.3) * 22 + Math.sin(s * 0.13 + p * 0.7) * 10
        const r = Math.sin(s * 0.29 + p * 1.7) * 3 + Math.sin(s * 0.11 + p) * 1.2
        const k = 1 + Math.sin(s * 0.21 + p * 0.5) * 0.02
        float.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${k.toFixed(4)})`
      }
      frame = requestAnimationFrame(float)
    }

    // Start once the pictures are decoded, so the first fade-in is smooth.
    void Promise.all(items.map((item) => item.img.decode().catch(() => undefined))).then(() => {
      if (stopped) return
      frame = requestAnimationFrame(float)
      requestAnimationFrame(() => show(0))
      sceneTimeline()
      timers.push(
        window.setInterval(() => {
          scene = (scene + 1) % SCENES.length
          show(scene)
          sceneTimeline()
        }, SCENE_MS),
      )
    })

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      for (const id of timers) {
        window.clearTimeout(id)
        window.clearInterval(id)
      }
      pen.stop()
    }
  }, [])

  return (
    <button
      ref={rootRef}
      type="button"
      className={styles.screen}
      onClick={advance}
      aria-label={t('screensaver.hint')}
      data-testid="screen-screensaver"
    >
      <span className={styles.layer} aria-hidden="true">
        {NAMES.filter((name) => ITEMS[name].layer === 'back').map((name) => (
          <ItemSlot key={name} name={name} />
        ))}
      </span>

      <svg className={styles.button} viewBox="0 0 600 600" aria-hidden="true">
        <path ref={buttonRef} d={BUTTON_PATH} style={{ fill: SCENES[0]!.color }} />
      </svg>

      <span className={styles.layer} aria-hidden="true">
        {NAMES.filter((name) => ITEMS[name].layer === 'front').map((name) => (
          <ItemSlot key={name} name={name} />
        ))}
      </span>

      <span className={styles.lettering} aria-hidden="true">
        <span className={styles.word} data-word="0">
          {TOUCH_ME.map((path, i) => (
            <span key={i} className={`${styles.letter} ${styles.in}`}>
              <svg viewBox="0 0 258 51">
                <path d={path} />
              </svg>
            </span>
          ))}
        </span>
        <span className={styles.word} data-word="1">
          {CHECK_IN.map(([transform, path], i) => (
            <span key={i} className={styles.letter}>
              <svg viewBox="0 0 258 51">
                <path d={path} transform={transform} />
              </svg>
            </span>
          ))}
        </span>
      </span>

      <span className={styles.logo} aria-hidden="true">
        <svg className={styles.mark} viewBox="0 0 74.9941 75.0036">
          <defs>
            <mask id="screensaver-pen" maskUnits="userSpaceOnUse" x="-5" y="-5" width="85" height="85">
              <g ref={penRef} className={styles.pen}>
                {LOGO_PEN_PATHS.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
            </mask>
          </defs>
          <g mask="url(#screensaver-pen)">
            {LOGO_PATHS.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </svg>
      </span>
    </button>
  )
}

function ItemSlot({ name }: { name: ItemName }) {
  const item = ITEMS[name]
  return (
    <span
      className={styles.slot}
      data-item={name}
      style={{
        left: item.cx - item.w / 2,
        top: item.cy - item.h / 2,
        width: item.w,
        height: item.h,
        transform: `rotate(${item.rotate}deg)`,
      }}
    >
      <span className={styles.float}>
        <span className={styles.fade} style={{ '--from-x': `${item.fromX}px`, '--from-y': `${item.fromY}px` } as CSSProperties}>
          <img src={item.src} alt="" decoding="async" draggable={false} />
        </span>
      </span>
    </span>
  )
}
