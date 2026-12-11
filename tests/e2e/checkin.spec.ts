import { expect, test, type Page } from '@playwright/test'

/*
 * End-to-end walkthroughs of the real app at iPad Air size.
 * Automated browsers get fast mode: no waiting times, no idle timeout.
 */

async function startCheckIn(page: Page) {
  await page.goto('/')
  await page.getByTestId('intro-start').click()
  await expect(page.getByTestId('screen-find-booking')).toBeVisible()
}

async function findBooking(page: Page, lastName: string) {
  await page.getByTestId('find-booking-last-name').fill(lastName)
  await page.getByTestId('find-booking-submit').click()
}

test('happy path: Mark Toonen from bell to room key', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')

  await expect(page.getByTestId('booking-name')).toHaveText('Mark Toonen')
  await expect(page.getByText('1 dog')).toBeVisible()
  await expect(page.getByText('€40')).toBeVisible()

  await page.getByTestId('booking-continue').click()
  await page.getByTestId('data-continue').click()
  await page.getByTestId('green-no').click()
  await page.getByTestId('overview-continue').click()
  await page.getByTestId('payment-simulate').click()
  await page.getByTestId('room-key-encode').click()
  await expect(page.getByTestId('screen-end')).toBeVisible()

  await page.getByTestId('end-done').click()
  await expect(page.getByTestId('screen-intro')).toBeVisible()
})

test('prepaid guest skips Payment', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Rossi')
  await page.getByTestId('booking-continue').click()
  await page.getByTestId('data-continue').click()
  await page.getByTestId('green-yes').click()
  await page.getByTestId('overview-continue').click()
  await expect(page.getByTestId('screen-room-key')).toBeVisible()
})

test('Find booking shows errors for empty and unknown names', async ({ page }) => {
  await startCheckIn(page)
  await page.getByTestId('find-booking-submit').click()
  await expect(page.getByRole('alert')).toHaveText('Please enter your last name.')

  await findBooking(page, 'Nobody')
  await expect(page.getByRole('alert')).toHaveText("We couldn't find a booking with that name.")

  // Typing clears the error.
  await page.getByTestId('find-booking-last-name').fill('Toon')
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('"Not my booking" goes back and forgets the booking', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-not-mine').click()
  await expect(page.getByTestId('screen-find-booking')).toBeVisible()
})

test('info dialogs open and close', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')

  await page.getByTestId('booking-info-balance').click()
  const balance = page.getByTestId('dialog-open-balance')
  await expect(balance).toBeVisible()
  await expect(balance.getByText('Already paid')).toBeVisible()
  await expect(balance.getByText('€456')).toBeVisible()
  await page.getByTestId('info-sheet-ok').click()
  await expect(balance).toHaveCount(0)

  await page.getByTestId('booking-info-breakfast').click()
  await expect(page.getByTestId('dialog-breakfast')).toBeVisible()
  await page.getByTestId('info-sheet-close').click()
  await expect(page.getByTestId('dialog-breakfast')).toHaveCount(0)
})

test('language: Intro flags, top-bar menu and full sheet', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('intro-language-de').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Zum Check-in/)

  await page.getByTestId('intro-start').click()
  await expect(page.getByTestId('top-bar-language')).toHaveText('DE')

  await page.getByTestId('top-bar-language').click()
  await page.getByTestId('language-menu').getByTestId('language-it').click()
  await expect(page.getByTestId('top-bar-language')).toHaveText('IT')
  await expect(page.getByText('Cognome')).toBeVisible()

  await page.getByTestId('top-bar-language').click()
  await page.getByTestId('language-menu-other').click()
  await page.getByTestId('language-sheet').getByTestId('language-ja').click()
  // Japanese shows English for now.
  await expect(page.getByText('Last name')).toBeVisible()
})

test('closing the check-in returns to the Intro in English', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('intro-language-it').click()
  await page.getByTestId('intro-start').click()
  await page.getByTestId('top-bar-close').click()
  await expect(page.getByTestId('screen-intro')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Ring to/)
})

test('declined payment can be retried (demo panel)', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.keyboard.press('Shift+D')
  await page.getByTestId('demo-panel').getByRole('button', { name: 'Decline' }).click()
  await page.getByTestId('demo-panel').getByRole('button', { name: 'Close' }).click()

  await page.getByTestId('booking-continue').click()
  await page.getByTestId('data-continue').click()
  await page.getByTestId('green-no').click()
  await page.getByTestId('overview-continue').click()
  await page.getByTestId('payment-simulate').click()
  await expect(page.getByText('Your payment was declined.')).toBeVisible()
  await expect(page.getByTestId('payment-simulate')).toHaveAccessibleName('Try again')
})

test('the canvas fills the iPad Air screen 1:1', async ({ page }) => {
  await page.goto('/')
  const box = await page.getByTestId('canvas').boundingBox()
  expect(box).toEqual({ x: 0, y: 0, width: 820, height: 1180 })
})

test.describe('home-screen app on iPad (status bar quirk)', () => {
  // iPadOS reports a window ~32 pt shorter than the screen in standalone mode.
  test.use({ viewport: { width: 820, height: 1148 }, screen: { width: 820, height: 1180 } })

  test('the canvas still fills the whole screen 1:1', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }))
    await page.goto('/')
    const box = await page.getByTestId('canvas').boundingBox()
    expect(box).toEqual({ x: 0, y: 0, width: 820, height: 1180 })
  })
})
