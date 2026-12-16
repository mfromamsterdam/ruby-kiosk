import { useEffect, useRef, useState } from 'react'
import poster from '../../assets/images/intro/bell-disco-poster.webp'
import { bellVideoIfReady, loadBellVideo } from '../../app/bellVideo'
import styles from './IntroScreen.module.css'

/**
 * Mark's animated disco bell (2026-12-16), as a looping video under the plunger.
 *
 * - The video plays on the iPad's graphics chip: smooth at 25 frames a second.
 * - Its background is #231F1F, encoded so it decodes to the page colour; on top of that its
 *   edges fade softly into the page (CSS mask), so no rectangle can ever show.
 * - The first frame shows straight away as a still picture. The video sits on top, invisible,
 *   and appears once its first frame is really on screen. Same frame, so you don't see a switch.
 * - Low Power Mode on iOS blocks autoplay: then the still bell simply stays.
 */
export function DiscoBell() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [source, setSource] = useState<string | null>(() => bellVideoIfReady())
  const [isShowing, setShowing] = useState(false)

  // Wait for the full download (usually already done while the screensaver was on).
  useEffect(() => {
    if (source) return
    let isCurrent = true
    void loadBellVideo().then((url) => {
      if (isCurrent) setSource(url)
    })
    return () => {
      isCurrent = false
    }
  }, [source])

  // iOS only autoplays a video that is muted, as a property, not just an attribute.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !source) return
    video.muted = true
    video.defaultMuted = true
    void video.play().catch(() => {
      // Autoplay refused (Low Power Mode): the still picture stays.
    })
  }, [source])

  function onPlaying() {
    const video = videoRef.current
    if (!video) return
    // Show the video only once a frame has actually been drawn, so there's never an empty moment.
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => setShowing(true))
    else window.setTimeout(() => setShowing(true), 50)
  }

  return (
    <div className={styles.bell} aria-hidden="true">
      <img src={poster} alt="" draggable={false} />
      {source && (
        <video
          ref={videoRef}
          src={source}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onPlaying={onPlaying}
          data-showing={isShowing || undefined}
          data-testid="intro-bell-video"
        />
      )}
    </div>
  )
}
