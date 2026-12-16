import bellVideoUrl from '../assets/video/bell-disco.mp4?url'

/**
 * The disco bell video on the "Ring to check in" screen, downloaded in full before it plays.
 *
 * Streaming a video lets it start before it has arrived, which on a first visit means a
 * stuttering start. So the whole file (≈ 2.8 MB) is fetched once, kept in memory, and the
 * video plays from that copy: smooth from the very first frame. Until it's there, the screen
 * shows the first frame as a still picture (the poster), which looks identical.
 */
let loading: Promise<string> | null = null
let ready: string | null = null

/** Start downloading (once). Resolves to a playable address of the in-memory copy. */
export function loadBellVideo(): Promise<string> {
  loading ??= fetch(bellVideoUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Bell video: ${response.status}`)
      return response.blob()
    })
    .then((blob) => {
      ready = URL.createObjectURL(blob)
      return ready
    })
    .catch(() => {
      // Fall back to playing straight from the server.
      ready = bellVideoUrl
      return ready
    })
  return loading
}

/** The address if the video is already downloaded, otherwise null. */
export function bellVideoIfReady(): string | null {
  return ready
}
