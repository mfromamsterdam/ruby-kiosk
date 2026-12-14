/**
 * The Ruby logo "writing itself" (ported from Mark's screensaver prototype).
 *
 * A thick pen line, traced along the letter strokes, is used as a mask over the logo.
 * Showing more or less of that line makes the logo appear or disappear in writing
 * order: R, then u+b in one go, then y. The speed follows the shape: slower in curves,
 * picking up after touch-down and easing off at the end of a stroke. Only real pen
 * lifts (R → u, b → y) pause.
 */

interface Stroke {
  path: SVGPathElement
  length: number
  start: number
}

interface SpeedProfile {
  /** Normalised time 0–1 … */
  time: number[]
  /** … and how much of the pen line is drawn at that time. */
  length: number[]
}

const PEN_LIFT_MS = [280, 340] // R → u, b → y
const ERASE_MS = 1600
const PAUSE_MS = 500
const WRITE_MS = 1600

export class LogoPen {
  private readonly strokes: Stroke[]
  private readonly total: number
  private readonly writeProfile: SpeedProfile
  private readonly eraseProfile: SpeedProfile
  private frame = 0
  private timer = 0

  constructor(paths: SVGPathElement[]) {
    let start = 0
    this.strokes = paths.map((path) => {
      const length = path.getTotalLength()
      const stroke = { path, length, start }
      start += length
      return stroke
    })
    this.total = start
    this.writeProfile = this.profile(true)
    this.eraseProfile = this.profile(false)
    this.show(0, this.total)
  }

  /** Unwrite the logo, pause, then write it again. */
  rewrite(): void {
    this.stop()
    this.run(this.eraseProfile, ERASE_MS, (x) => this.show(x, this.total), () => {
      this.timer = window.setTimeout(() => {
        this.run(this.writeProfile, WRITE_MS, (x) => this.show(0, x))
      }, PAUSE_MS)
    })
  }

  /** Stop any animation and leave the logo fully written. */
  stop(): void {
    cancelAnimationFrame(this.frame)
    window.clearTimeout(this.timer)
    this.show(0, this.total)
  }

  /** Show the pen line between lengths a and b (0…total). One dash per stroke, so no stray round-cap dots. */
  private show(a: number, b: number): void {
    for (const stroke of this.strokes) {
      const from = Math.min(Math.max(a - stroke.start, 0), stroke.length)
      const to = Math.min(Math.max(b - stroke.start, 0), stroke.length)
      const visible = to - from
      const style = stroke.path.style
      if (visible <= 0.01) {
        style.visibility = 'hidden'
        continue
      }
      style.visibility = 'visible'
      style.strokeDasharray = `${visible} ${stroke.length * 3}`
      style.strokeDashoffset = String(-from)
    }
  }

  private run(profile: SpeedProfile, ms: number, draw: (length: number) => void, done?: () => void): void {
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min((now - t0) / ms, 1)
      draw(lengthAt(profile, k))
      if (k < 1) this.frame = requestAnimationFrame(step)
      else done?.()
    }
    this.frame = requestAnimationFrame(step)
  }

  /** Time ↔ length along the whole pen line, slower where the line turns. */
  private profile(withLifts: boolean): SpeedProfile {
    const STEP = 0.2
    const time = [0]
    const length = [0]
    let t = 0
    let l = 0
    this.strokes.forEach((stroke, index) => {
      const n = Math.max(4, Math.ceil(stroke.length / STEP))
      const segment = stroke.length / n
      const points: [number, number][] = []
      for (let i = 0; i <= n; i++) {
        const p = stroke.path.getPointAtLength((stroke.length * i) / n)
        points.push([p.x, p.y])
      }
      const angles: number[] = []
      for (let i = 0; i < n; i++) {
        const [x0, y0] = points[i]!
        const [x1, y1] = points[i + 1]!
        angles.push(Math.atan2(y1 - y0, x1 - x0))
      }
      const turn = angles.map((angle, i) => {
        if (i === 0) return 0
        const d = Math.abs(angle - angles[i - 1]!)
        return d > Math.PI ? 2 * Math.PI - d : d
      })
      // Turning rate over a ~3 unit window (radians per unit of length).
      const w = Math.round(1.5 / STEP)
      const curvature = turn.map((_, i) => {
        let sum = 0
        for (let j = -w; j <= w; j++) sum += turn[i + j] ?? 0
        return sum / ((2 * w + 1) * segment)
      })
      let speed = curvature.map((c, i) => {
        const done = i * segment
        const rest = stroke.length - done
        let k = 1 / (1 + c * 1.1) // curves are slower
        k *= 0.45 + 0.55 * Math.min(1, done / 5) // accelerate from touch-down
        k *= 0.6 + 0.4 * Math.min(1, rest / 3) // ease off at the end
        return Math.max(k, 0.22)
      })
      // Smooth the speed curve (gaussian, ~1.6 units) so speed changes are fluid.
      const g = Math.round(1.6 / STEP)
      const weights: number[] = []
      for (let j = -g; j <= g; j++) weights.push(Math.exp(-(j * j) / (2 * (g / 2) ** 2)))
      speed = speed.map((_, i) => {
        let sum = 0
        let weight = 0
        for (let j = -g; j <= g; j++) {
          const x = speed[i + j]
          if (x !== undefined) {
            sum += x * weights[j + g]!
            weight += weights[j + g]!
          }
        }
        return sum / weight
      })
      for (const k of speed) {
        t += segment / k
        l += segment
        time.push(t)
        length.push(l)
      }
      const lift = PEN_LIFT_MS[index]
      if (withLifts && lift) {
        t += lift * 0.06
        time.push(t)
        length.push(l)
      }
    })
    return { time: time.map((x) => x / t), length }
  }
}

function lengthAt({ time, length }: SpeedProfile, k: number): number {
  let lo = 0
  let hi = time.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (time[mid]! <= k) lo = mid
    else hi = mid
  }
  const tLo = time[lo]!
  const tHi = time[hi]!
  const lLo = length[lo]!
  const lHi = length[hi]!
  const f = tHi > tLo ? (k - tLo) / (tHi - tLo) : 0
  return lLo + (lHi - lLo) * f
}
