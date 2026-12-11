/*
 * The illustrated look of the 3D bell, written as GPU shaders.
 *
 * Every surface works the same way:
 *   1. Work out how light it is (0 = shadow, 1 = highlight), like a pencil value study.
 *   2. Pick the colour for that value from a small palette sampled from the original
 *      illustration (gold, warm mirror greys, black base).
 *   3. Print it with engraving dots: a fine halftone + grain that stays fixed to the
 *      screen, like ink on paper, while the bell turns underneath.
 * The mirror tiles each get their own flat angle, so they flash as the bell turns.
 */

export const vertexShader = /* glsl */ `
  varying vec3 vObj;        // position on the part itself (turns with the bell)
  varying vec3 vNormalView; // surface direction as seen from the camera

  void main() {
    vObj = position;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Shared helpers: palette ramps, grain, halftone and lighting. */
const common = /* glsl */ `
  uniform vec3 uLight;      // key light, camera space (upper left, as in the illustration)
  uniform vec3 uFill;       // weaker light from the other side
  uniform float uGrain;     // 0 = smooth, 1 = full engraving
  uniform float uPx;        // device pixels per canvas pixel
  uniform float uGlints;
  uniform mat3 uObjToView;  // turns part directions into camera directions

  varying vec3 vObj;
  varying vec3 vNormalView;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }

  // Colour ramps sampled from the illustration (dark → light).
  vec3 ramp5(float t, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e) {
    t = clamp(t, 0.0, 1.0) * 4.0;
    if (t < 1.0) return mix(a, b, t);
    if (t < 2.0) return mix(b, c, t - 1.0);
    if (t < 3.0) return mix(c, d, t - 2.0);
    return mix(d, e, t - 3.0);
  }
  vec3 goldRamp(float t) {
    return ramp5(t, vec3(0.22, 0.15, 0.05), vec3(0.55, 0.38, 0.12), vec3(0.87, 0.65, 0.29), vec3(0.98, 0.81, 0.46), vec3(1.0, 0.97, 0.86));
  }
  vec3 mirrorRamp(float t) {
    return ramp5(t, vec3(0.08, 0.075, 0.07), vec3(0.21, 0.2, 0.19), vec3(0.45, 0.43, 0.41), vec3(0.76, 0.74, 0.71), vec3(0.99, 0.98, 0.95));
  }
  vec3 blackRamp(float t) {
    return ramp5(t, vec3(0.06, 0.055, 0.05), vec3(0.11, 0.10, 0.095), vec3(0.18, 0.17, 0.16), vec3(0.32, 0.30, 0.28), vec3(0.62, 0.59, 0.56));
  }

  // Ink coverage of a 45° halftone dot screen at this spot (canvas pixels).
  float halftone(vec2 p, float tone, float cell) {
    vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / cell;
    float d = length(fract(q) - 0.5);
    float radius = sqrt(clamp(1.0 - tone, 0.0, 1.0)) * 0.64;
    float aa = 0.6 / cell;
    return 1.0 - smoothstep(radius - aa, radius + aa, d);
  }

  // Engraving: halftone dots plus random stipple, darker where the tone is darker.
  float ink(float tone, float dotWeight) {
    vec2 p = gl_FragCoord.xy / uPx;
    float dots = halftone(p, tone, 3.0);
    float stipple = step(tone + 0.1, hash(floor(p * 1.3)));
    return clamp(dots * dotWeight + stipple * 0.6, 0.0, 1.0);
  }

  // Print a colour ramp at a tone: the ramp colour with engraving ink on top.
  vec3 printed(float tone, vec3 lit, vec3 inkColour, float dotWeight) {
    float k = ink(tone, dotWeight) * uGrain;
    return mix(lit, inkColour, k * 0.85);
  }

  // Soft studio "room" a metal surface reflects: bright above, dark below, two lights.
  float environment(vec3 r) {
    float sky = smoothstep(-0.4, 0.9, r.y);
    float key = pow(max(dot(r, uLight), 0.0), 8.0);
    float fill = pow(max(dot(r, uFill), 0.0), 6.0) * 0.4;
    return sky * 0.45 + key * 0.75 + fill;
  }

  // Polished metal also shows light and dark stripes (the room's horizon, windows…).
  float stripes(vec3 r) {
    return 0.5 + 0.5 * cos(r.y * 11.0 + 0.6);
  }
`

/** Polished gold: stem, collar, ring and button. */
export const goldFragment = /* glsl */ `
  ${common}
  void main() {
    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;
    vec3 v = vec3(0.0, 0.0, 1.0);
    vec3 r = reflect(-v, n);
    float diffuse = max(dot(n, uLight), 0.0);
    float spec = pow(max(dot(r, uLight), 0.0), 30.0);
    float tone = 0.12 + diffuse * 0.32 + environment(r) * 0.45 + stripes(r) * 0.42 + spec * 0.8;
    // brighten for the ink that goes on top, so the average value stays right
    vec3 lit = goldRamp(tone + 0.12 * uGrain);
    vec3 colour = printed(tone, lit, goldRamp(0.05), 0.7);
    gl_FragColor = vec4(colour, 1.0);
  }
`

/** The disco dome: rows of small square mirrors, each flashing on its own. */
export const mirrorFragment = /* glsl */ `
  ${common}
  uniform float uRows;   // tile rows from the rim to the top

  const float PI = 3.14159265;

  void main() {
    vec3 dir = normalize(vObj * vec3(1.0, 1.0 / 0.88, 1.0)); // undo the dome's flattening for the tile grid
    float lat = asin(clamp(dir.y, 0.0, 1.0));
    float lon = atan(dir.z, dir.x);

    // Which tile are we on? Fewer tiles per row towards the top, so they stay square.
    float dLat = (PI * 0.5) / uRows;
    float row = floor(lat / dLat);
    float latC = (row + 0.5) * dLat;
    float perRow = max(6.0, floor(2.0 * PI * cos(latC) / dLat));
    float u = (lon + PI) / (2.0 * PI) * perRow;
    float col = floor(u);
    vec2 inTile = vec2(fract(u), fract(lat / dLat));

    float seed = hash(vec2(row, col));
    float seed2 = hash(vec2(col * 1.7, row * 3.1));
    float seed3 = hash(vec2(row * 5.3, col * 0.7));

    // Each mirror is flat and slightly crooked: one direction for the whole tile.
    float lonC = (col + 0.5) / perRow * 2.0 * PI - PI;
    vec3 facet = vec3(cos(latC) * cos(lonC), sin(latC), cos(latC) * sin(lonC));
    facet = normalize(facet + (vec3(seed, seed2, seed3) - 0.5) * 0.16);
    vec3 n = normalize(uObjToView * facet);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);

    // Mirror value: its own shade, what it reflects, and a flash when it catches the light.
    float own = 0.02 + 0.98 * pow(seed, 1.5);
    float reflected = environment(r);
    float flash = pow(max(dot(r, uLight), 0.0), 60.0) * 1.8 + pow(max(dot(r, uFill), 0.0), 90.0) * 0.7;
    vec3 smoothN = normalize(vNormalView);
    float facing = 0.72 + 0.28 * max(smoothN.z, 0.0); // a little darker towards the edge
    facing *= 0.45 + 0.55 * smoothstep(0.0, 0.3, lat); // shadow where the dome meets the ring
    // The soft warm glow on the lit side of the dome (upper left in the illustration).
    float glow = pow(max(dot(smoothN, normalize(uLight + vec3(0.0, 0.0, 1.0))), 0.0), 5.0);
    float tone = (own * 0.8 + reflected * 0.3) * facing + glow * 0.22 + flash * uGlints;

    bool isGold = seed2 < 0.06 || (flash > 0.35 && seed3 < 0.45);
    vec3 lit = isGold ? goldRamp(tone + 0.1 * uGrain) : mirrorRamp(tone + 0.1 * uGrain);
    vec3 inkColour = isGold ? goldRamp(0.05) : mirrorRamp(0.0);
    vec3 colour = printed(min(tone, 1.0), lit, inkColour, 0.3);
    colour = mix(colour, colour * vec3(1.1, 1.0, 0.82), glow * 0.45); // warm light on the lit side

    // Thin warm seams between the mirrors.
    vec2 edge = min(inTile, 1.0 - inTile);
    float widthU = fwidth(u) * 0.9 + 0.025;
    float widthV = fwidth(lat / dLat) * 0.9 + 0.035;
    float seam = 1.0 - min(smoothstep(0.0, widthU, edge.x), smoothstep(0.0, widthV, edge.y));
    colour = mix(colour, vec3(0.55, 0.48, 0.38), seam * 0.75);

    gl_FragColor = vec4(colour, 1.0);
  }
`

/** Black base with a sparkly, sand-blasted finish. */
export const baseFragment = /* glsl */ `
  ${common}
  void main() {
    vec3 n = normalize(vNormalView);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float diffuse = max(dot(n, uLight), 0.0);
    float spec = pow(max(dot(r, uLight), 0.0), 12.0);
    // Rounded edges of the two tiers catch a line of light, as in the illustration.
    float edge = smoothstep(0.25, 0.6, n.y) * (1.0 - smoothstep(0.8, 0.97, n.y));
    float tone = 0.12 + diffuse * 0.3 + environment(r) * 0.3 + spec * 0.4 + edge * 0.35;

    vec3 colour = blackRamp(tone * 0.8);
    // Specks of light in the finish: more of them where it's lit. They turn with the bell.
    float speck = hash3(floor(vObj * 0.8));
    float density = (0.18 + tone * 0.7) * (0.3 + uGrain * 0.7);
    colour = mix(colour, blackRamp(0.75 + tone * 0.25), step(1.0 - density, speck) * 0.85);
    // Dark grain from the print.
    colour *= 1.0 - ink(tone + 0.25, 0.3) * uGrain * 0.35;
    gl_FragColor = vec4(colour, 1.0);
  }
`

/** The dark outline: the back of each part, pushed out a few pixels. */
export const outlineVertex = /* glsl */ `
  uniform float uOutline;
  void main() {
    vec3 pushed = position + normal * uOutline;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pushed, 1.0);
  }
`

export const outlineFragment = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.06, 0.05, 0.045, 1.0);
  }
`
