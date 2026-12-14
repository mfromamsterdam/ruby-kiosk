import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design-system/tokens.css'
import './design-system/fonts.css'
import './design-system/global.css'
import { App } from './app/App'
import { installCanvasMeasuring } from './app/canvasStore'
import { installIdleMonitor } from './app/idleStore'
import { installKioskBehaviour } from './app/installKioskBehaviour'
import { preloadAssets } from './app/preloadAssets'

installKioskBehaviour()
installCanvasMeasuring()
installIdleMonitor()

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Pictures and fonts of every later screen, loaded in the background.
preloadAssets()
