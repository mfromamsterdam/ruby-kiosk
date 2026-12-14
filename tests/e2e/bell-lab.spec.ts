import { expect, test } from '@playwright/test'

/*
 * Bell lab (bell-lab.html): the Intro with the 3D bell, separate from the check-in flow.
 */

test('hybrid bell (default): the drawing with turning tiles; rings on a tap, not on a spin', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/bell-lab.html')
  await expect(page.locator('[data-testid="bell-hybrid-canvas"][data-ready="true"]')).toBeAttached()
  const box = await page.getByTestId('bell-hybrid-touch').boundingBox()
  if (!box) throw new Error('no bell')

  await page.mouse.move(box.x + 250, box.y + 400)
  await page.mouse.down()
  await page.mouse.move(box.x + 550, box.y + 400, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByTestId('bell-lab-rang')).toHaveCount(0)

  await page.mouse.click(box.x + 390, box.y + 300)
  await expect(page.getByTestId('bell-lab-rang')).toBeVisible()
  expect(errors).toEqual([])
})

test('full 3D bell draws and rings on a tap, not on a spin', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/bell-lab.html#hybrid=0')
  const canvas = page.getByTestId('bell-3d-canvas')
  await expect(canvas).toBeVisible()
  const box = await canvas.boundingBox()
  if (!box) throw new Error('no bell canvas')

  // Spin: drag across the dome. No ring.
  await page.mouse.move(box.x + 250, box.y + 400)
  await page.mouse.down()
  await page.mouse.move(box.x + 550, box.y + 400, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByTestId('bell-lab-rang')).toHaveCount(0)

  // Tap: rings.
  await page.mouse.click(box.x + 410, box.y + 350)
  await expect(page.getByTestId('bell-lab-rang')).toBeVisible()
  expect(errors).toEqual([])
})

test('tuning sliders are kept in the page link', async ({ page }) => {
  await page.goto('/bell-lab.html#grain=0.3')
  await page.getByTestId('bell-lab-tune').click()
  await expect(page.getByTestId('bell-lab-grain')).toHaveValue('0.3')
  await page.getByTestId('bell-lab-idleSpin').fill('6')
  await expect(page).toHaveURL(/idleSpin=6/)
  await expect(page).toHaveURL(/grain=0.3/)
})

test('the check-in Intro still uses the flat bell image', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('screen-screensaver').click()
  await expect(page.getByTestId('screen-intro')).toBeVisible()
  await expect(page.getByTestId('bell-3d')).toHaveCount(0)
})
