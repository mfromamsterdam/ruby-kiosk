/*
 * The illustrated look of the 3D bell, written as GPU shaders.
 *
 * Like the illustration, everything is printed with round dots instead of smooth shading:
 *   1. Work out how light a spot is (0 = shadow, 1 = highlight).
 *   2. Gold and the black base are printed as a halftone with a few inks: e.g. gold with dark
 *      dots in the mid-tones, white with gold dots in the highlights, dark with gold dots in the
 *      shadows. The dots sit on the surface and follow its shape, so they curve around the ring
 *      and stretch into dashes towards the edges, as in the drawing.
 *   3. The mirror tiles are flat-ish, with a fine grain of round specks and cream seams.
 * All colours are sampled from the illustration (artwork colours, kept here, not in tokens).
 */

export const vertexShader = /* glsl */ `
  attribute float aS;       // distance along the part's side profile (canvas px)
  varying vec3 vObj;        // position on the part itself (turns with the bell)
  varying vec3 vObjNormal;  // surface direction on the part itself
  varying vec3 vNormalView; // surface direction as seen from the camera
  varying float vS;

  void main() {
    vObj = position;
    vObjNormal = normal;
    vS = aS;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Shared helpers: lighting, dot patterns and colour ramps. */
const common = /* glsl */ `
  uniform vec3 uLight;      // key light, camera space (upper left, as in the illustration)
  uniform vec3 uFill;       // weaker light from the other side
  uniform float uGrain;     // 0 = smooth, 1 = fully printed with dots
  uniform float uGlints;
  uniform float uRadius;    // the part's typical radius, so dots go evenly around it
  uniform float uCell;      // dot spacing in canvas px
  uniform mat3 uObjToView;  // turns part directions into camera directions

  varying vec3 vObj;
  varying vec3 vObjNormal;
  varying vec3 vNormalView;
  varying float vS;

  const float PI = 3.14159265;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Soft studio "room" a metal surface reflects: bright above, dark below, two lights.
  float environment(vec3 r) {
    float sky = smoothstep(-0.4, 0.9, r.y);
    float key = pow(max(dot(r, uLight), 0.0), 8.0);
    float fill = pow(max(dot(r, uFill), 0.0), 6.0) * 0.4;
    return sky * 0.45 + key * 0.75 + fill;
  }

  // Polished metal shows bands: the room's horizon, and windows as upright streaks.
  float bands(vec3 r) {
    float horizon = 0.5 + 0.5 * cos(r.y * 10.0 + 0.6);
    float windows = smoothstep(0.55, 0.9, 0.5 + 0.5 * cos(r.x * 9.0 - 1.2));
    return horizon * 0.6 + windows * 0.5;
  }

  // Dot grid on the surface: around the part and along its profile; flat tops use a plain grid.
  vec2 surfaceCells(float cell) {
    vec3 n = normalize(vObjNormal);
    vec2 p;
    if (abs(n.y) > 0.8) {
      p = vObj.xz / cell;
    } else {
      float around = max(3.0, floor(2.0 * PI * uRadius / cell + 0.5));
      p = vec2(atan(vObj.z, vObj.x) / (2.0 * PI) * around, vS / cell);
    }
    p.x += 0.5 * mod(floor(p.y), 2.0); // staggered rows, like a printing screen
    return p;
  }

  // How much of this spot is covered by a dot, for a given coverage (0–1). Round dots that
  // grow until they touch, then turn into round holes: a classic halftone.
  // Where the dots would get smaller than a pixel (surfaces seen edge-on) they fade to their
  // average tone instead of turning into stripes.
  float dotInk(vec2 p, float coverage) {
    float blur = length(fwidth(p));
    float aa = clamp(blur * 0.7, 0.02, 0.45);
    coverage = clamp(coverage, 0.0, 1.0);
    float ink;
    if (coverage < 0.5) {
      float r = sqrt(coverage / PI);
      ink = 1.0 - smoothstep(r - aa, r + aa, length(fract(p) - 0.5));
    } else {
      float hole = sqrt((1.0 - coverage) / PI);
      ink = smoothstep(hole - aa, hole + aa, length(fract(p + 0.5) - 0.5));
    }
    return mix(ink, coverage, smoothstep(0.35, 0.8, blur));
  }

  // Halftone with four inks, dark → light. Between two neighbouring inks the darker one is
  // printed as dots on the lighter one, so every tone is made of crisp dots.
  vec3 halftone4(float tone, vec2 p, vec3 c0, vec3 c1, vec3 c2, vec3 c3) {
    float t = clamp(tone, 0.0, 0.999) * 3.0;
    float band = floor(t);
    float f = t - band;
    vec3 dark = band < 1.0 ? c0 : band < 2.0 ? c1 : c2;
    vec3 light = band < 1.0 ? c1 : band < 2.0 ? c2 : c3;
    vec3 printedColour = mix(light, dark, dotInk(p, 1.0 - f));
    vec3 smoothColour = mix(dark, light, f);
    return mix(smoothColour, printedColour, uGrain);
  }

  // Small round specks scattered on a grid (one possible speck per cell): grain, sand.
  float specks(vec2 p, float density, float radius) {
    vec2 c = floor(p);
    if (hash(c) > density) return 0.0;
    vec2 centre = vec2(hash(c + 3.1), hash(c + 7.7)) * 0.5 + 0.25;
    float blur = length(fwidth(p));
    float aa = clamp(blur * 0.7, 0.02, 0.4);
    float speck = 1.0 - smoothstep(radius - aa, radius + aa, length(fract(p) - centre));
    return speck * (1.0 - smoothstep(0.35, 0.8, blur)); // too small to see: leave them out
  }
`

/** Polished gold: ring, collar, stem and button. */
export const goldFragment = /* glsl */ `
  ${common}
  void main() {
    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float diffuse = max(dot(n, uLight), 0.0);
    float spec = pow(max(dot(r, uLight), 0.0), 24.0);
    float tone = 0.05 + diffuse * 0.32 + environment(r) * 0.38 + bands(r) * 0.32 + spec * 0.9;
    // Flat tops (the button) get the illustration's sweep: bright at the front left, dark at the back right.
    vec3 on = normalize(vObjNormal);
    if (on.y > 0.8) {
      vec3 p = uObjToView * vec3(vObj.x, 0.0, vObj.z);
      float sweep = clamp(0.5 - p.x / (uRadius * 2.2) - p.y / (uRadius * 3.0), 0.0, 1.0);
      tone = mix(tone, 0.15 + sweep * 0.95, 0.75);
    }
    tone = smoothstep(0.0, 1.0, tone); // a bit more contrast, like the print

    vec3 colour = halftone4(
      tone,
      surfaceCells(uCell),
      vec3(0.11, 0.07, 0.02),  // shadow ink
      vec3(0.55, 0.37, 0.10),  // deep gold
      vec3(0.90, 0.68, 0.30),  // gold
      vec3(1.0, 0.97, 0.88)    // highlight (paper white)
    );
    gl_FragColor = vec4(colour, 1.0);
  }
`

/** The disco dome: rows of small square mirrors, each flashing on its own. */
export const mirrorFragment = /* glsl */ `
  ${common}
  uniform float uRows;     // tile rows from the rim to the top
  uniform float uSquash;   // the dome's flattening (height / radius)
  uniform float uCollar;   // where the collar sits (height on the dome, 0–1), for its shadow

  vec3 mirrorRamp(float t) {
    vec3 a = vec3(0.07, 0.065, 0.06);
    vec3 b = vec3(0.22, 0.21, 0.2);
    vec3 c = vec3(0.47, 0.45, 0.43);
    vec3 d = vec3(0.77, 0.75, 0.72);
    vec3 e = vec3(0.98, 0.97, 0.93);
    t = clamp(t, 0.0, 1.0) * 4.0;
    if (t < 1.0) return mix(a, b, t);
    if (t < 2.0) return mix(b, c, t - 1.0);
    if (t < 3.0) return mix(c, d, t - 2.0);
    return mix(d, e, t - 3.0);
  }

  void main() {
    vec3 dir = normalize(vObj * vec3(1.0, 1.0 / uSquash, 1.0)); // the tile grid ignores the flattening
    float lat = asin(clamp(dir.y, 0.0, 1.0));
    float lon = atan(dir.z, dir.x);

    // Which tile are we on? Fewer tiles per row towards the top, so they stay square.
    float dLat = (PI * 0.5) / uRows;
    float row = floor(lat / dLat);
    float latC = (row + 0.5) * dLat;
    float perRow = max(6.0, floor(2.0 * PI * cos(latC) / dLat));
    float u = (lon + PI) / (2.0 * PI) * perRow;
    float col = floor(u);
    float v = lat / dLat;
    vec2 inTile = vec2(fract(u), fract(v));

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
    float own = 0.03 + 0.97 * pow(seed, 2.0);
    float reflected = environment(r);
    float flash = pow(max(dot(r, uLight), 0.0), 60.0) * 1.8 + pow(max(dot(r, uFill), 0.0), 90.0) * 0.7;
    vec3 smoothN = normalize(vNormalView);
    float facing = 0.72 + 0.28 * max(smoothN.z, 0.0);
    float glow = pow(max(dot(smoothN, normalize(uLight + vec3(0.0, 0.0, 1.0))), 0.0), 5.0);
    // A slight gradient across each tile, as if each mirror were drawn by hand.
    float shade = mix(0.9, 1.08, inTile.y) * mix(1.04, 0.94, inTile.x);
    float tone = ((own * 0.8 + reflected * 0.3) * facing + glow * 0.22) * shade + flash * uGlints;

    bool isGold = seed2 < 0.06 || (flash > 0.35 && seed3 < 0.45);
    vec3 base = mirrorRamp(tone);
    if (isGold) base = mix(vec3(0.42, 0.29, 0.09), vec3(1.0, 0.86, 0.55), clamp(tone, 0.0, 1.0));
    base = mix(base, base * vec3(1.08, 1.0, 0.85), glow * 0.4); // warm light on the lit side

    // Fine grain of round specks: darker specks in the darker tiles, light specks in the light ones.
    vec2 grainCells = vec2(u, v) * 9.0;
    float darkSpecks = specks(grainCells, (1.0 - clamp(tone, 0.0, 1.0)) * 0.55 + 0.08, 0.2);
    float lightSpecks = specks(grainCells + 17.0, clamp(tone, 0.0, 1.0) * 0.35, 0.18);
    vec3 colour = base;
    colour = mix(colour, colour * 0.55, darkSpecks * uGrain);
    colour = mix(colour, min(colour * 1.35 + 0.08, vec3(1.0)), lightSpecks * uGrain);

    // Cream seams between the mirrors.
    vec2 edge = min(inTile, 1.0 - inTile);
    float wu = fwidth(u) * 1.2;
    float wv = fwidth(v) * 1.2;
    float seam = 1.0 - min(smoothstep(0.0, wu, edge.x), smoothstep(0.0, wv, edge.y));
    colour = mix(colour, vec3(0.9, 0.84, 0.72) * (0.55 + 0.45 * facing), seam * 0.9);

    // Dark contact shadows: under the ring's lip and around the collar.
    float underRing = 1.0 - smoothstep(0.0, 0.09, lat);
    float aroundCollar = smoothstep(uCollar - 0.035, uCollar - 0.005, dir.y);
    colour *= 1.0 - max(underRing * 0.85, aroundCollar * 0.92);

    gl_FragColor = vec4(colour, 1.0);
  }
`

/** Black base: dark with sand specks, more and brighter specks where lit, bright rounded edges. */
export const baseFragment = /* glsl */ `
  ${common}
  void main() {
    vec3 n = normalize(vNormalView);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float diffuse = max(dot(n, uLight), 0.0);
    float spec = pow(max(dot(r, uLight), 0.0), 18.0);
    // Rounded edges of the two tiers catch a thin line of light, as in the illustration.
    float ny = normalize(vObjNormal).y;
    float crest = smoothstep(0.38, 0.6, ny) * (1.0 - smoothstep(0.7, 0.88, ny));
    float tone = 0.05 + diffuse * 0.22 + environment(r) * 0.08 + spec * 0.2 + crest * (0.15 + diffuse * 0.4);
    tone = clamp(tone, 0.0, 1.0);

    vec2 cells = surfaceCells(uCell);
    vec3 black = vec3(0.07, 0.065, 0.06);
    vec3 light = vec3(0.82, 0.79, 0.75);
    vec3 colour = mix(black, vec3(0.13, 0.125, 0.12), tone);
    // Sand: fine light specks, denser and brighter where it's lit.
    float sand = specks(cells * 1.1 + 11.0, 0.45 + tone * 0.5, 0.2 + tone * 0.12);
    float grit = specks(cells * 1.9 + 5.0, 0.4 + tone * 0.4, 0.17);
    colour = mix(colour, light * (0.55 + 0.45 * tone), sand * uGrain * 0.8);
    colour = mix(colour, light * 0.38, grit * uGrain * 0.7);
    // The brightest edges become light with dark dots, like the drawing.
    float edgeLight = smoothstep(0.45, 0.95, tone) * 0.85;
    colour = mix(colour, mix(light, black, dotInk(cells, 1.0 - edgeLight)), edgeLight * mix(0.6, 1.0, uGrain));
    gl_FragColor = vec4(colour, 1.0);
  }
`

/** The dark outline: a slightly larger copy of each part, seen from inside. */
export const outlineVertex = /* glsl */ `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const outlineFragment = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.06, 0.05, 0.045, 1.0);
  }
`
