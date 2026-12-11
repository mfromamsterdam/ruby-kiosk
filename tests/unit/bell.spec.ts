import { expect, test } from '@playwright/test'
import { DEFAULT_SETTINGS, settingsFromHash, settingsToHash } from '../../src/features/intro/bell3d/settings'

test('bell settings round-trip through the link, only changes are written', () => {
  expect(settingsToHash(DEFAULT_SETTINGS)).toBe('')
  const changed = { ...DEFAULT_SETTINGS, idleSpin: 6, grain: 0.3 }
  expect(settingsToHash(changed)).toBe('#idleSpin=6&grain=0.3')
  expect(settingsFromHash('#idleSpin=6&grain=0.3')).toEqual(changed)
})

test('bell settings from a link are kept within the slider ranges', () => {
  const settings = settingsFromHash('#tilt=500&grain=abc&nonsense=1')
  expect(settings.tilt).toBe(50)
  expect(settings.grain).toBe(DEFAULT_SETTINGS.grain)
})
