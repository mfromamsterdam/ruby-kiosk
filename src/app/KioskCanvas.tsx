import type { CSSProperties, ReactNode } from 'react'
import styles from './KioskCanvas.module.css'
import { useCanvas } from './canvasStore'

/**
 * The fixed 820 × 1180 design canvas, scaled to fit any window.
 * Figma pixel values can be used 1:1 inside it.
 */
export function KioskCanvas({ children }: { children: ReactNode }) {
  const scale = useCanvas((s) => s.scale)
  return (
    <div className={styles.viewport}>
      <div className={styles.canvas} style={{ '--scale': scale } as CSSProperties} data-testid="canvas">
        {children}
      </div>
    </div>
  )
}
