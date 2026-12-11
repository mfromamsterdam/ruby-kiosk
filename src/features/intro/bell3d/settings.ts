/**
 * Everything about the 3D bell that can be tuned in the Bell lab.
 * The lab keeps these in its link (…/bell-lab.html#spin=0.35&…), so a link
 * can be shared to say "this one".
 */
export interface BellSettings {
  /** Which bell: 1 = the drawing with turning tiles (hybrid), 0 = the full 3D model. */
  hybrid: number
  /** Turning speed when nobody touches it, in turns per minute. */
  idleSpin: number
  /** How strongly a flick keeps it spinning (1 = follows the finger exactly). */
  flick: number
  /** Seconds a flick takes to settle back to the idle turn. */
  settle: number
  /** How far we look down on the bell's foot, in degrees (illustration ≈ 32). */
  tilt: number
  /** Light direction around the bell, in degrees (−: from the left, as in the image). */
  lightAngle: number
  /** Brightness of the flashes on the mirror tiles. */
  glints: number
  /** Amount of engraving dots (0 = smooth shading, 1 = printed with dots like the illustration). */
  grain: number
  /** Dark outline around the bell, in canvas pixels. */
  outline: number
  /** How deep the button goes down when pressed, in canvas pixels (Figma loop: 50). */
  pressDepth: number
  /** 1 = the button dips every 3 seconds, as in Figma. */
  attractLoop: number
}

export const DEFAULT_SETTINGS: BellSettings = {
  hybrid: 1,
  idleSpin: 3,
  flick: 1.4,
  settle: 2.2,
  tilt: 30,
  lightAngle: -40,
  glints: 1,
  grain: 1,
  outline: 2,
  pressDepth: 40,
  attractLoop: 1,
}

export interface SettingRange {
  key: keyof BellSettings
  label: string
  min: number
  max: number
  step: number
}

/** Slider ranges for the Bell lab (developer text, English only). */
export const SETTING_RANGES: readonly SettingRange[] = [
  { key: 'hybrid', label: 'Bell (1 = drawing, 0 = full 3D)', min: 0, max: 1, step: 1 },
  { key: 'idleSpin', label: 'Idle spin (turns / min)', min: 0, max: 12, step: 0.5 },
  { key: 'flick', label: 'Flick strength', min: 0, max: 3, step: 0.1 },
  { key: 'settle', label: 'Settle time (s)', min: 0.3, max: 6, step: 0.1 },
  { key: 'tilt', label: '3D only: camera tilt (°)', min: 10, max: 50, step: 1 },
  { key: 'lightAngle', label: '3D only: light angle (°)', min: -90, max: 90, step: 5 },
  { key: 'glints', label: '3D only: tile flashes', min: 0, max: 2, step: 0.05 },
  { key: 'grain', label: '3D only: print dots (0 = smooth)', min: 0, max: 1, step: 0.05 },
  { key: 'outline', label: '3D only: outline (px)', min: 0, max: 8, step: 0.5 },
  { key: 'pressDepth', label: '3D only: press depth (px)', min: 10, max: 60, step: 1 },
  { key: 'attractLoop', label: 'Attract loop (0 / 1)', min: 0, max: 1, step: 1 },
]

/** Reads settings from a link hash like "#idleSpin=4&grain=0.5"; unknown keys are ignored. */
export function settingsFromHash(hash: string): BellSettings {
  const settings = { ...DEFAULT_SETTINGS }
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  for (const range of SETTING_RANGES) {
    const raw = params.get(range.key)
    if (raw === null) continue
    const value = Number(raw)
    if (Number.isFinite(value)) settings[range.key] = Math.min(range.max, Math.max(range.min, value))
  }
  return settings
}

/** Only the settings that differ from the defaults, as a link hash. */
export function settingsToHash(settings: BellSettings): string {
  const params = new URLSearchParams()
  for (const range of SETTING_RANGES) {
    if (settings[range.key] !== DEFAULT_SETTINGS[range.key]) params.set(range.key, String(settings[range.key]))
  }
  const text = params.toString()
  return text ? `#${text}` : ''
}
