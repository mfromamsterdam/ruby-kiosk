import {
  BackSide,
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
    [265, 48], [264, 56], [264, 74], [262, 84], [257, 91], [250, 96], [246, 100], [244, 112], [0, 112],
  ],
  ring: [
    [0, 110], [240, 110], [245, 113], [246, 128], [243, 132], [246, 136], [246, 158], [244, 163], [238, 165], [0, 165],
  ],
  collar: [[0, 332], [62, 332], [64, 337], [62, 344], [46, 346], [44, 352], [36, 356], [0, 356]],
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
  private outlines: ShaderMaterial[] = []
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
    for (const material of this.outlines) material.uniforms.uOutline!.value = settings.outline
    for (const material of this.outlines) material.visible = settings.outline > 0
  }

  /** Match the drawing resolution to the screen (sharp on the iPad's Retina display). */
  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * this.pixelScale()
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(BELL_VIEW.width, BELL_VIEW.height, false)
    for (const material of this.materials) material.uniforms.uPx!.value = ratio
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
    for (const material of [...this.materials, ...this.outlines]) material.dispose()
    this.renderer.dispose()
  }

  // ── Building the bell ─────────────────────────────────────────────

  private build() {
    const gold = () => this.surface(goldFragment)
    this.addPart(this.bell, lathe(PROFILES.base), this.surface(baseFragment))
    this.addPart(this.bell, lathe(PROFILES.ring), gold())
    const dome = new SphereGeometry(DOME.radius, 160, 64, 0, turn, 0, Math.PI / 2)
    dome.scale(1, DOME.squash, 1)
    dome.computeVertexNormals()
    const domeMaterial = this.surface(mirrorFragment, { uRows: { value: DOME.rows } })
    const domeMesh = this.addPart(this.bell, dome, domeMaterial)
    domeMesh.position.y = DOME.centre
    this.addPart(this.bell, lathe(PROFILES.collar), gold())
    this.addPart(this.button, lathe(PROFILES.stem), gold())
    this.addPart(this.button, lathe(PROFILES.button), gold())
    this.bell.add(this.button)
    this.scene.add(this.bell)
  }

  private surface(fragmentShader: string, extra: Record<string, { value: unknown }> = {}) {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uLight: { value: new Vector3() },
        uFill: { value: new Vector3() },
        uGrain: { value: 1 },
        uPx: { value: 2 },
        uGlints: { value: 1 },
        uObjToView: { value: new Matrix3() },
        ...extra,
      },
    })
    this.materials.push(material)
    return material
  }

  private addPart(parent: Group, geometry: BufferGeometry, material: ShaderMaterial) {
    const mesh = new Mesh(geometry, material)
    const outlineMaterial = new ShaderMaterial({
      vertexShader: outlineVertex,
      fragmentShader: outlineFragment,
      uniforms: { uOutline: { value: 3 } },
      side: BackSide,
    })
    this.outlines.push(outlineMaterial)
    mesh.add(new Mesh(geometry, outlineMaterial))
    parent.add(mesh)
    return mesh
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

function lathe(points: ReadonlyArray<readonly [number, number]>) {
  return new LatheGeometry(
    points.map(([r, h]) => new Vector2(r, h)),
    160,
  )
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
