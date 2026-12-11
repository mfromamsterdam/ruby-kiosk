import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../design-system/tokens.css'
import '../design-system/fonts.css'
import '../design-system/global.css'
import { installCanvasMeasuring } from '../app/canvasStore'
import { installKioskBehaviour } from '../app/installKioskBehaviour'
import { KioskCanvas } from '../app/KioskCanvas'
import { BellLab } from './BellLab'

/*
 * Bell lab: a separate page (bell-lab.html) with only the Intro and the 3D bell,
 * to try things without touching the check-in flow. No journey, no idle timer.
 */
installKioskBehaviour()
installCanvasMeasuring()

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <KioskCanvas>
      <BellLab />
    </KioskCanvas>
  </StrictMode>,
)
