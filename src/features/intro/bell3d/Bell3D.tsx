import { useEffect, useRef } from 'react'
import { useCanvas } from '../../../app/canvasStore'
import { BellScene } from './BellScene'
import type { BellSettings } from './settings'
import styles from './Bell3D.module.css'

interface Bell3DProps {
  settings: BellSettings
  /** The guest tapped the bell (a spin or hold doesn't count). */
  onTap: () => void
  /** Text on the button ("PRESS"). */
  label: string
  /** Set to true to play one ring (button down + shiver). */
  ringing: boolean
}

/**
 * The 3D disco bell for the Intro, in the style of the illustration.
 * Turns slowly by itself; drag to spin it, hold to stop it, flick to let it
 * spin on, tap to ring. If the device can't draw 3D, nothing is shown and the
 * screen can fall back to the flat image.
 */
export function Bell3D({ settings, onTap, label, ringing }: Bell3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const sceneRef = useRef<BellScene | null>(null)
  const onTapRef = useRef(onTap)
  onTapRef.current = onTap
  const scale = useCanvas((s) => s.scale)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const scene = new BellScene(canvas, settings, () => useCanvas.getState().scale)
    scene.onTap = () => onTapRef.current()
    scene.onLabel = (x, y, squash) => {
      const label = labelRef.current
      if (!label) return
      label.style.left = `${x}px`
      label.style.top = `${y}px`
      label.style.setProperty('--squash', String(squash))
    }
    sceneRef.current = scene
    return () => {
      scene.dispose()
      sceneRef.current = null
    }
    // The scene is built once; settings are passed in below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => sceneRef.current?.applySettings(settings), [settings])
  useEffect(() => sceneRef.current?.resize(), [scale])
  useEffect(() => {
    if (ringing) sceneRef.current?.ring()
  }, [ringing])

  return (
    <div className={styles.bell} data-testid="bell-3d">
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" data-testid="bell-3d-canvas" />
      {/* "PRESS" printed on the button top; the scene moves and squashes it to sit on the button. */}
      <span ref={labelRef} className={styles.label} aria-hidden="true">
        {label}
      </span>
    </div>
  )
}
