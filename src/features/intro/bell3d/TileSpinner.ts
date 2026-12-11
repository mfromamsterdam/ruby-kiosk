import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from 'three'
import domeTiles from '../../../assets/images/intro/bell-dome-tiles.webp'
import domeLight from '../../../assets/images/intro/bell-dome-light.png'
import domeMask from '../../../assets/images/intro/bell-dome-mask.png'

/**
 * The "hybrid" bell: the illustration stays exactly as drawn, and only the
 * mirror tiles of the dome turn.
 *
 * How: every pixel of the dome is traced back to a spot on a ball (the ball's size
 * and angle were fitted to the tile seams in the illustration). Turning the ball,
 * we look up which tile is now at that spot in a band of the drawing's own tiles,
 * unwrapped all the way around. The light (the glow upper left, the darker edges)
 * is kept separately and stays put, so tiles brighten as they pass through it.
 *
 * Works in the pixels of bell-base.webp (1268 × 974).
 */

/** The ball fitted to the illustration's tile rows (image pixels / radians). */
const SPHERE = { cx: 638.9, cy: 391.3, radius: 382.3, tilt: 0.443, squash: 0.936 }
const IMAGE = { width: 1268, height: 974 }

/**
 * The tile band (bell-dome-tiles.webp) was made from the drawing by tools/bell-hybrid/make_dome_assets.py:
 * each row of tiles cut out tile by tile and laid out all the way around, with the front kept
 * as drawn. It starts 3 rows below the dome's equator and stores the tiles at 45 % brightness.
 */
const BAND = { latMin: -3 * (Math.PI / 2 / 13), detailScale: 0.45 }

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uTiles;
  uniform sampler2D uMask;
  uniform sampler2D uLight;
  uniform float uLatMin;
  uniform float uDetailScale;
  uniform float uAngle;
  uniform vec4 uSphere;   // centre x, centre y, radius, tilt
  uniform float uSquash;
  uniform vec2 uSize;     // image size in pixels
  varying vec2 vUv;

  void main() {
    vec2 p = vec2(vUv.x * uSize.x, (1.0 - vUv.y) * uSize.y);
    float mask = texture2D(uMask, vUv).r;
    if (mask < 0.004) discard;

    // This pixel → a spot on the ball (front surface).
    float t = uSphere.w;
    float u = clamp((p.x - uSphere.x) / uSphere.z, -0.999, 0.999);
    float v = (uSphere.y - p.y) / uSphere.z;
    float q = sqrt(1.0 - u * u);
    float a = sqrt(pow(uSquash * cos(t), 2.0) + pow(sin(t), 2.0));
    float delta = atan(sin(t), uSquash * cos(t));
    float beta = delta + asin(clamp(v / (q * a), -1.0, 1.0));
    float lat = asin(clamp(q * sin(beta), -1.0, 1.0));
    float lon = atan(u, q * cos(beta));

    // Turn the ball.
    float turned = lon - uAngle;

    // Look the tile up in the band of the drawing's own tiles, unwrapped all the way around
    // (bell-dome-tiles.webp; longitude 0 in the middle, the top row at the top).
    vec2 bandUv = vec2(turned / 6.28318531 + 0.5, (lat - uLatMin) / (1.57079633 - uLatMin));
    vec3 detail = texture2D(uTiles, bandUv).rgb / uDetailScale;

    // Put the light of this spot back on: the glow stays put while the tiles pass through it.
    // The light map's alpha marks where tiles turn: not in a thin ring right around the collar and
    // along the ring's edge, where the drawing's dark shadow lines stay as drawn.
    vec4 light = texture2D(uLight, vUv);
    vec3 colour = clamp(detail * light.rgb, 0.0, 1.0);
    float alpha = mask * light.a;
    gl_FragColor = vec4(colour * alpha, alpha); // premultiplied: soft edge onto the drawing
  }
`

export class TileSpinner {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new OrthographicCamera(0, IMAGE.width, IMAGE.height, 0, -1, 1)
  private material: ShaderMaterial
  private textures: Texture[] = []
  private ready = false

  /** Called once all images are loaded and the first frame is drawn. */
  onReady: () => void = () => undefined

  constructor(
    canvas: HTMLCanvasElement,
    private displaySize: { width: number; height: number },
    private pixelScale: () => number,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' })
    this.renderer.setClearColor(0x000000, 0)
    const loader = new TextureLoader()
    const load = (url: string, wrapAround = false) => {
      const texture = loader.load(url, () => this.checkReady())
      if (wrapAround) {
        texture.wrapS = RepeatWrapping
        texture.anisotropy = 4
      }
      this.textures.push(texture)
      return texture
    }
    this.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      premultipliedAlpha: true,
      uniforms: {
        uTiles: { value: load(domeTiles, true) },
        uMask: { value: load(domeMask) },
        uLight: { value: load(domeLight) },
        uAngle: { value: 0 },
        uSphere: { value: [SPHERE.cx, SPHERE.cy, SPHERE.radius, SPHERE.tilt] },
        uSquash: { value: SPHERE.squash },
        uSize: { value: [IMAGE.width, IMAGE.height] },
        uLatMin: { value: BAND.latMin },
        uDetailScale: { value: BAND.detailScale },
      },
    })
    const plane = new Mesh(new PlaneGeometry(IMAGE.width, IMAGE.height), this.material)
    plane.position.set(IMAGE.width / 2, IMAGE.height / 2, 0)
    this.scene.add(plane)
    this.resize()
  }

  private loaded = 0
  private checkReady() {
    this.loaded += 1
    if (this.loaded === 3) {
      this.ready = true
      this.render(0)
      this.onReady()
    }
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * this.pixelScale()
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(this.displaySize.width, this.displaySize.height, false)
    if (this.ready) this.renderer.render(this.scene, this.camera)
  }

  /** Draw the dome turned by `angle` radians. */
  render(angle: number) {
    if (!this.ready) return
    this.material.uniforms.uAngle!.value = angle
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.textures.forEach((texture) => texture.dispose())
    this.material.dispose()
    this.renderer.dispose()
  }
}
