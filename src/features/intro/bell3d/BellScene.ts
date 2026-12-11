import {
  BackSide,
  BufferAttribute,
  Group,
  LatheGeometry,
  Matrix3,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three'
import type { BellSettings } from './settings'
import { baseFragment, goldFragment, mirrorFragment, outlineFragment, outlineVertex, vertexShader } from './shaders'

/**
 * The bell is drawn on its own 820 × 750 canvas area, starting 300 px from the top of the screen.
 * 1 unit in the 3D scene = 1 canvas pixel, so sizes below are measured from the illustration.
 */
export const BELL_VIEW = { top: 300, width: 820, height: 750 } as const

/** Where the middle of the bell's foot sits on screen (from the illustration). */
const ANCHOR = { x: 406, y: 856 }

/** Side profiles (radius, height) of the turned parts, traced from the illustration. */
const PROFILES = {
  // Two black tiers with rounded tops, as in the illustration.
  base: [
    [0, 0], [282, 0], [288, 4], [290, 16], [289, 28], [285, 36], [277, 42], [268, 45],
    [265, 48], [264, 56], [264, 74], [262, 84], [257, 91], [252, 96], [249, 100], [248, 108], [0, 108],
  ],
  ring: [
    [0, 100], [240, 100], [245, 113], [246, 128], [243, 132], [246, 136], [246, 158], [244, 163], [238, 165], [0, 165],
  ],
  // Stacked rings around the stem: a wide flat ring, a middle ring, a small top ring.
  collar: [
    [0, 330], [68, 330], [70, 334], [68, 339], [55, 341], [53, 350], [50, 354], [41, 355],
    [39, 363], [36, 367], [28, 368], [0, 368],
  ],
  stem: [[0, 346], [25, 346], [25, 426], [33, 429], [36, 437], [33, 445], [27, 449], [0, 449]],
  button: [[0, 449], [58, 449], [89, 451], [97, 455], [97, 464], [93, 468], [70, 469.5], [0, 470]],
} as const
/** The dome is a little flatter than a half ball (height 90 % of its radius). */
const DOME = { centre: 144, radius: 234, squash: 0.88, rows: 16 }

/** Top of the button, for placing the "PRESS" label. */
export const BUTTON_TOP = 470

/**
 * The illustration has a little perspective: the button top looks flatter than the foot.
 * A camera far away (6000 canvas px) with a narrow lens gives the same gentle effect.
 */
const CAMERA_DISTANCE = 6000
const LENS = 2 * Math.atan(BELL_VIEW.height / 2 / CAMERA_DISTANCE) * (180 / Math.PI)

/** Figma attract loop: down at 4.6 % of 3 s, back up at 20 %. */
const LOOP_SECONDS = 3

const turn = Math.PI * 2

export class BellScene {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(LENS, BELL_VIEW.width / BELL_VIEW.height, 100, 10000)
  private bell = new Group()
  private button = new Group()
  private materials: ShaderMaterial[] = []
  private outlineMaterial = new ShaderMaterial({ vertexShader: outlineVertex, fragmentShader: outlineFragment, side: BackSide })
  private outlineParts: Array<{ mesh: Mesh; build: (width: number) => BufferGeometry }> = []
  private outlineWidth = -1
  private settings: BellSettings
  private frame = 0
  private lastTime = 0
  private clock = 0

  // Turning
  private angle = 0.6
  private velocity = 0 // turns per second
  private dragging: { id: number; lastX: number; lastT: number; startX: number; startY: number; startT: number; moved: boolean } | null = null
  private samples: Array<{ dx: number; dt: number }> = []

  // Ringing
  private pressStart = -1
  private wobbleStart = -1

  /** Called when the guest taps the bell (not when they spin it). */
  onTap: () => void = () => undefined
  /** Called every frame with where the middle of the button top is (drawing-area px) and how flat it looks, for the label. */
  onLabel: (x: number, y: number, squash: number) => void = () => undefined

  constructor(private canvas: HTMLCanvasElement, settings: BellSettings, private pixelScale: () => number) {
    this.settings = settings
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    this.renderer.setClearColor(0x000000, 0)
    this.velocity = settings.idleSpin / 60
    this.build()
    this.applySettings(settings)
    this.resize()
    canvas.addEventListener('pointerdown', this.onPointerDown)
    canvas.addEventListener('pointermove', this.onPointerMove)
    canvas.addEventListener('pointerup', this.onPointerUp)
    canvas.addEventListener('pointercancel', this.onPointerUp)
    document.addEventListener('visibilitychange', this.onVisibility)
    this.start()
  }

  /** Change tuning while running (Bell lab sliders). */
  applySettings(settings: BellSettings) {
    this.settings = settings
    const tilt = (settings.tilt * Math.PI) / 180
    this.camera.position.set(0, Math.sin(tilt) * CAMERA_DISTANCE, Math.cos(tilt) * CAMERA_DISTANCE)
    this.camera.lookAt(0, 0, 0)
    // The middle of the foot looks at the centre of the view; shift the view so it lands where the illustration has it.
    this.camera.setViewOffset(
      BELL_VIEW.width,
      BELL_VIEW.height,
      BELL_VIEW.width / 2 - ANCHOR.x,
      BELL_VIEW.height / 2 - (ANCHOR.y - BELL_VIEW.top),
      BELL_VIEW.width,
      BELL_VIEW.height,
    )
    this.camera.updateMatrixWorld()
    const a = (settings.lightAngle * Math.PI) / 180
    const light = new Vector3(Math.sin(a) * 0.75, 0.7, Math.cos(a) * 0.75).normalize()
    const fill = new Vector3(-light.x, 0.25, 0.6).normalize()
    for (const material of this.materials) {
      material.uniforms.uLight!.value = light
      material.uniforms.uFill!.value = fill
      material.uniforms.uGrain!.value = settings.grain
      material.uniforms.uGlints!.value = settings.glints
    }
    // The outline is a slightly larger copy of each part; rebuild it when its width changes.
    if (settings.outline !== this.outlineWidth) {
      this.outlineWidth = settings.outline
      for (const part of this.outlineParts) {
        part.mesh.geometry.dispose()
        part.mesh.geometry = part.build(settings.outline)
        part.mesh.visible = settings.outline > 0
      }
    }
  }

  /** Match the drawing resolution to the screen (sharp on the iPad's Retina display). */
  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * this.pixelScale()
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(BELL_VIEW.width, BELL_VIEW.height, false)
  }

  /** Ring once: button down and up, the bell shivers. */
  ring() {
    this.pressStart = this.clock
    this.wobbleStart = this.clock + 0.12
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.canvas.removeEventListener('pointerdown', this.onPointerDown)
    this.canvas.removeEventListener('pointermove', this.onPointerMove)
    this.canvas.removeEventListener('pointerup', this.onPointerUp)
    this.canvas.removeEventListener('pointercancel', this.onPointerUp)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.scene.traverse((object) => {
      if (object instanceof Mesh) object.geometry.dispose()
    })
    for (const material of [...this.materials, this.outlineMaterial]) material.dispose()
    this.renderer.dispose()
  }

  // ── Building the bell ─────────────────────────────────────────────

  private build() {
    // Dot spacing per material (canvas px), as in the illustration: big dots on gold, finer on the base.
    const gold = (radius: number) => this.surface(goldFragment, radius, 4.2)
    this.addPart(this.bell, PROFILES.base, this.surface(baseFragment, 270, 3.4), true)
    this.addPart(this.bell, PROFILES.ring, gold(246), true)
    this.addDome()
    this.addPart(this.bell, PROFILES.collar, gold(60), true)
    this.addPart(this.button, PROFILES.stem, gold(26), true)
    this.addPart(this.button, PROFILES.button, gold(97), true)
    this.bell.add(this.button)
    this.scene.add(this.bell)
  }

  private surface(fragmentShader: string, radius: number, cell: number, extra: Record<string, { value: unknown }> = {}) {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uLight: { value: new Vector3() },
        uFill: { value: new Vector3() },
        uGrain: { value: 1 },
        uGlints: { value: 1 },
        uRadius: { value: radius },
        uCell: { value: cell },
        uObjToView: { value: new Matrix3() },
        ...extra,
      },
    })
    this.materials.push(material)
    return material
  }

  /** A turned part, plus (optionally) its outline: a copy grown by the outline width, seen from inside. */
  private addPart(parent: Group, profile: Profile, material: ShaderMaterial, outlined: boolean) {
    const mesh = new Mesh(lathe(profile), material)
    parent.add(mesh)
    if (outlined) {
      const outline = new Mesh(lathe(offsetProfile(profile, 0)), this.outlineMaterial)
      outline.renderOrder = -1
      mesh.add(outline)
      this.outlineParts.push({ mesh: outline, build: (width) => lathe(offsetProfile(profile, width)) })
    }
  }

  private addDome() {
    const material = this.surface(mirrorFragment, DOME.radius, 4, {
      uRows: { value: DOME.rows },
      uSquash: { value: DOME.squash },
      uCollar: { value: Math.sqrt(1 - (70 / DOME.radius) ** 2) },
    })
    const mesh = new Mesh(dome(DOME.radius, DOME.squash * DOME.radius), material)
    mesh.position.y = DOME.centre
    const outline = new Mesh(dome(DOME.radius, DOME.squash * DOME.radius), this.outlineMaterial)
    outline.renderOrder = -1
    mesh.add(outline)
    this.outlineParts.push({ mesh: outline, build: (width) => dome(DOME.radius + width, DOME.squash * DOME.radius + width) })
    this.bell.add(mesh)
  }

  // ── Every frame ───────────────────────────────────────────────────

  private start() {
    this.lastTime = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000)
    this.lastTime = now
    this.clock += dt
    this.update(dt)
    this.render()
    this.frame = requestAnimationFrame(this.tick)
  }

  private update(dt: number) {
    const idle = this.settings.idleSpin / 60
    if (!this.dragging) {
      // A flick slowly settles back to the idle turn.
      const ease = 1 - Math.exp(-dt / Math.max(0.1, this.settings.settle / 3))
      this.velocity += (idle - this.velocity) * ease
      this.angle += this.velocity * dt * turn
    }
    this.bell.rotation.y = this.angle

    // Button: a tap press wins over the attract loop.
    let offset = 0
    if (this.pressStart >= 0) {
      const t = this.clock - this.pressStart
      offset = pressCurve(t / 0.6)
      if (t > 0.6) this.pressStart = -1
    } else if (this.settings.attractLoop >= 1 && !this.dragging) {
      offset = loopCurve((this.clock % LOOP_SECONDS) / LOOP_SECONDS)
    }
    const depth = offset * this.settings.pressDepth
    this.button.position.y = -depth
    this.reportLabel(BUTTON_TOP - depth)

    // A small shiver after ringing.
    if (this.wobbleStart >= 0) {
      const t = this.clock - this.wobbleStart
      const shiver = t < 0 ? 0 : Math.sin(t * 38) * Math.exp(-t * 6) * 0.012
      this.bell.rotation.z = shiver
      if (t > 1.2) {
        this.wobbleStart = -1
        this.bell.rotation.z = 0
      }
    }
  }

  /** Where "PRESS" goes: the projected centre of the button top, squashed by how flat the top is seen. */
  private reportLabel(height: number) {
    const centre = new Vector3(0, height, 0).project(this.camera)
    const front = new Vector3(0, height, 40).project(this.camera)
    const x = ((centre.x + 1) / 2) * BELL_VIEW.width
    const y = ((1 - centre.y) / 2) * BELL_VIEW.height
    const frontY = ((1 - front.y) / 2) * BELL_VIEW.height
    // Figma squashes "PRESS" to 75.5 %; follow the camera tilt from there.
    this.onLabel(x, y, clamp(((frontY - y) / 40) * 1.6, 0.3, 1))
  }

  private render() {
    this.bell.updateMatrixWorld()
    const toView = new Matrix3().setFromMatrix4(new Matrix4().multiplyMatrices(this.camera.matrixWorldInverse, this.bell.matrixWorld))
    for (const material of this.materials) material.uniforms.uObjToView!.value = toView
    this.renderer.render(this.scene, this.camera)
  }

  // ── Touch: spin, hold, flick, tap ─────────────────────────────────

  private onPointerDown = (event: PointerEvent) => {
    if (this.dragging) return
    this.canvas.setPointerCapture(event.pointerId)
    const t = performance.now()
    this.dragging = { id: event.pointerId, lastX: event.clientX, lastT: t, startX: event.clientX, startY: event.clientY, startT: t, moved: false }
    this.samples = []
    this.velocity = 0 // a finger on the bell holds it still
  }

  private onPointerMove = (event: PointerEvent) => {
    const drag = this.dragging
    if (!drag || drag.id !== event.pointerId) return
    const scale = this.pixelScale()
    const dx = (event.clientX - drag.lastX) / scale // canvas pixels
    const t = performance.now()
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) / scale > 8) drag.moved = true
    // Dragging across the front of the bell turns it like a globe: one radius ≈ one radian.
    this.angle += (dx / DOME.radius) * Math.max(0.3, this.settings.flick * 0.7)
    this.samples.push({ dx, dt: Math.max(1, t - drag.lastT) })
    if (this.samples.length > 5) this.samples.shift()
    drag.lastX = event.clientX
    drag.lastT = t
  }

  private onPointerUp = (event: PointerEvent) => {
    const drag = this.dragging
    if (!drag || drag.id !== event.pointerId) return
    this.dragging = null
    const held = performance.now() - drag.startT
    if (!drag.moved && held < 400) {
      this.velocity = this.settings.idleSpin / 60
      this.onTap()
      return
    }
    // Let go while still moving: keep spinning with that speed, times the flick strength.
    const recent = this.samples.filter((_, i, all) => i >= all.length - 3)
    const still = performance.now() - drag.lastT > 80
    if (recent.length === 0 || still) {
      this.velocity = 0
      return
    }
    const dx = recent.reduce((sum, s) => sum + s.dx, 0)
    const dt = recent.reduce((sum, s) => sum + s.dt, 0) / 1000
    const radiansPerSecond = (dx / DOME.radius / dt) * this.settings.flick
    this.velocity = clamp(radiansPerSecond / turn, -3, 3)
  }

  private onVisibility = () => {
    cancelAnimationFrame(this.frame)
    if (!document.hidden) this.start()
  }
}

type Profile = ReadonlyArray<readonly [number, number]>

/**
 * A turned part from its side profile, with "aS": how far along the profile each point
 * is. The print dots use it to run evenly along the surface.
 */
function lathe(profile: Profile) {
  const segments = 160
  const geometry = new LatheGeometry(
    profile.map(([r, h]) => new Vector2(r, h)),
    segments,
  )
  const lengths: number[] = [0]
  for (let j = 1; j < profile.length; j++) {
    const [r0, h0] = profile[j - 1]!
    const [r1, h1] = profile[j]!
    lengths.push(lengths[j - 1]! + Math.hypot(r1 - r0, h1 - h0))
  }
  const count = geometry.attributes.position!.count
  const along = new Float32Array(count)
  for (let k = 0; k < count; k++) along[k] = lengths[k % profile.length]!
  geometry.setAttribute('aS', new BufferAttribute(along, 1))
  return geometry
}

/** The flattened half ball of mirrors. */
function dome(radius: number, height: number) {
  const geometry = new SphereGeometry(radius, 160, 64, 0, turn, 0, Math.PI / 2)
  geometry.scale(1, height / radius, 1)
  geometry.computeVertexNormals()
  geometry.setAttribute('aS', new BufferAttribute(new Float32Array(geometry.attributes.position!.count), 1))
  return geometry
}

/**
 * The profile grown outwards by `width` (for the outline). Each point moves along the
 * average direction of its two neighbouring edges; points on the axis stay on the axis.
 */
function offsetProfile(profile: Profile, width: number): Profile {
  return profile.map(([r, h], j) => {
    const [pr, ph] = profile[Math.max(0, j - 1)]!
    const [nr, nh] = profile[Math.min(profile.length - 1, j + 1)]!
    // Outward normal of the edge from previous to next point: (dh, -dr).
    let nx = nh - ph
    let ny = -(nr - pr)
    const length = Math.hypot(nx, ny) || 1
    nx /= length
    ny /= length
    return [r === 0 ? 0 : Math.max(0, r + nx * width), h + ny * width] as const
  })
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Tap: down fast (0.14 s), back up with a little spring (Figma: 0.6 s, down at 23 %). */
function pressCurve(p: number) {
  if (p <= 0 || p >= 1) return 0
  if (p < 0.23) return easeOut(p / 0.23)
  return 1 - easeOut((p - 0.23) / 0.77)
}

/** Attract loop from Figma: down at 4.6 % of 3 s, up again by 20 %, then rest. */
function loopCurve(p: number) {
  if (p < 0.0463) return p / 0.0463
  if (p < 0.2006) return 1 - (p - 0.0463) / (0.2006 - 0.0463)
  return 0
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t)
}
