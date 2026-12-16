/**
 * Loads every picture and font of the check-in in the background, right after launch,
 * so no screen has to wait for its images when it slides in.
 *
 * Each picture is downloaded *and decoded* (turned into pixels) ahead of time, and kept
 * referenced here so the iPad keeps it ready in memory. One at a time, in the order a
 * guest meets them, so the screen that is showing never competes for bandwidth.
 */

import { loadBellVideo } from './bellVideo'

// Every image in the app, as URLs (Vite fills these in at build time).
const IMAGES = import.meta.glob<string>('../assets/images/**/*.{webp,png,jpg,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Folders in the order a guest meets them. */
const ORDER = ['screensaver', 'intro', 'flags', 'collage', 'shapes', 'green-option', 'payment', 'room-key', 'key-ready']

/** Only used by the Bell lab page, not by the check-in. */
const LAB_ONLY = /bell-dome-/

/** Decoded pictures stay referenced, so they stay ready. */
const kept: HTMLImageElement[] = []

function rank(path: string): number {
  const index = ORDER.findIndex((folder) => path.includes(`/images/${folder}/`))
  return index < 0 ? ORDER.length : index
}

async function preloadImage(url: string): Promise<void> {
  const image = new Image()
  image.decoding = 'async'
  image.src = url
  kept.push(image)
  try {
    await image.decode()
  } catch {
    // A picture that fails here simply loads the normal way later.
  }
}

async function preloadFonts(): Promise<void> {
  const loads: Promise<unknown>[] = []
  document.fonts.forEach((face) => loads.push(face.load().catch(() => undefined)))
  await Promise.all(loads)
}

/** Start once the first screen is up. Called once at launch. */
export function preloadAssets(): void {
  const urls = Object.entries(IMAGES)
    .filter(([path]) => !LAB_ONLY.test(path))
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([, url]) => url)

  const start = async () => {
    await preloadFonts()
    // The bell video first: the bell screen comes right after the screensaver.
    await loadBellVideo()
    for (const url of urls) await preloadImage(url)
  }
  // Let the first screen paint first.
  window.setTimeout(() => void start(), 300)
}
