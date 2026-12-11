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
import domeMasks from '../../../assets/images/intro/bell-dome-masks.png'
import bellBase from '../../../assets/images/intro/bell-base.webp'

/**
 * The "hybrid" bell: the illustration's brass (button, collar, ring, base) stays exactly
 * as drawn; the disco dome underneath is drawn in full and turns.
 *
 * How: every pixel of the dome is traced back to a spot on a ball (the ball's size
 * and angle were fitted to the tile seams in the illustration). Turning the ball,
 * we look up which tile is now at that spot in a band of the drawing's own tiles,
 * rebuilt straight and laid out all the way around. The light (the glow upper left,
 * the darker edges, the shadows at the collar and ring) stays put, so tiles brighten
 * as they pass through it. The drawing's brass is laid on top, so the dome runs
 * neatly under the collar and the ring.
 *
 * Works in the pixels of bell-base.webp (1268 × 974).
 */

/** The ball fitted to the illustration's tile rows (image pixels / radians). */
const SPHERE = { cx: 638.9, cy: 391.3, radius: 382.3, tilt: 0.443, squash: 0.936 }
const IMAGE = { width: 1268, height: 974 }

/**
 * The tile band (bell-dome-tiles.webp) was made from the drawing by tools/bell-hybrid/make_dome_assets.py:
 * the inside of each drawn tile, rebuilt as a straight tile with even seams, all the way around.
 * It starts 3 rows below the dome's equator and stores the tiles at 45 % brightness.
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
  uniform sampler2D uImage;  // the illustration (bell-base.webp)
  uniform sampler2D uMasks;  // r: the dome we draw, g: the brass laid on top (collar, stem, ring, base)
  uniform sampler2D uLight;  // the dome's light, with soft shadows at the collar and the ring
  uniform sampler2D uTiles;  // the drawing's tiles, rebuilt straight, all the way around
  uniform float uLatMin;
  uniform float uDetailScale;
  uniform float uAngle;
  uniform vec4 uSphere;      // centre x, centre y, radius, tilt
  uniform float uSquash;
  uniform vec2 uSize;        // image size in pixels
  varying vec2 vUv;

  void main() {
    vec4 masks = texture2D(uMasks, vUv);
    float dome = masks.r;
    float brass = masks.g;
    vec4 drawing = texture2D(uImage, vUv);
    if (dome < 0.004 && brass < 0.004) discard;

    // This pixel → a spot on the ball (front surface).
    vec2 p = vec2(vUv.x * uSize.x, (1.0 - vUv.y) * uSize.y);
    float t = uSphere.w;
    float u = clamp((p.x - uSphere.x) / uSphere.z, -0.999, 0.999);
    float v = (uSphere.y - p.y) / uSphere.z;
    float q = sqrt(1.0 - u * u);
    float a = sqrt(pow(uSquash * cos(t), 2.0) + pow(sin(t), 2.0));
    float delta = atan(sin(t), uSquash * cos(t));
    float beta = delta + asin(clamp(v / (q * a), -1.0, 1.0));
    float lat = asin(clamp(q * sin(beta), -1.0, 1.0));
    float lon = atan(u, q * cos(beta));

    // Turn the ball and look up the tile now at this spot (longitude 0 in the middle of the band).
    float turned = lon - uAngle;
    vec2 bandUv = vec2(turned / 6.28318531 + 0.5, (lat - uLatMin) / (1.57079633 - uLatMin));
    vec3 detail = texture2D(uTiles, bandUv, -0.75).rgb / uDetailScale; // -0.75: a little sharper

    // Light stays put: the glow and the shadows don't turn, the tiles pass through them.
    vec3 domeColour = clamp(detail * texture2D(uLight, vUv).rgb, 0.0, 1.0);

    // The drawing's brass lies on top of the dome.
    vec3 colour = mix(domeColour, drawing.rgb, brass);
    float alpha = max(dome, brass * drawing.a);
    gl_FragColor = vec4(colour * alpha, alpha); // premultiplied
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
        // Keep tiles sharp where the dome is seen at a slant (near the top and the sides).
        texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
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
        uImage: { value: load(bellBase) },
        uMasks: { value: load(domeMasks) },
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
    if (this.loaded === 4) {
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
