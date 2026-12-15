import { expect, test, type Page } from '@playwright/test'

/*
 * End-to-end walkthroughs of the real app at iPad Air size.
 * Automated browsers get fast mode: no waiting times, no idle timeout.
 */

/** The kiosk opens on the screensaver; a tap anywhere shows the bell screen. */
async function openBellScreen(page: Page) {
  await page.goto('/')
  await page.getByTestId('screen-screensaver').click()
  await expect(page.getByTestId('screen-intro')).toBeVisible()
}

async function startCheckIn(page: Page) {
  await openBellScreen(page)
  await page.getByTestId('intro-start').click()
  await expect(page.getByTestId('screen-find-booking')).toBeVisible()
}

async function findBooking(page: Page, lastName: string) {
  await page.getByTestId('find-booking-last-name').fill(lastName)
  await page.getByTestId('find-booking-submit').click()
}

/** Billing, About you and a signature, the way a guest would do it. */
async function fillDataCollection(page: Page) {
  await fillBilling(page)
  await page.getByTestId('about-you-nationality').click()
  await page.keyboard.type('nether')
  await page.keyboard.press('Enter')
  await page.keyboard.type('12041985')
  await page.getByTestId('about-you-continue').click()
  await sign(page)
  await page.getByTestId('signature-submit').click()
}

async function fillBilling(page: Page) {
  await page.getByTestId('billing-email').fill('mark@example.com')
  await page.getByTestId('billing-invoice-myself').click()
  await page.getByTestId('billing-country').click()
  await page.keyboard.type('nether')
  await page.keyboard.press('Enter')
  await page.getByTestId('billing-postal-code').fill('1011 AB')
  await page.getByTestId('billing-city').fill('Amsterdam')
  await page.getByTestId('billing-street').fill('Damrak')
  await page.getByTestId('billing-number').fill('1')
  await page.getByTestId('billing-continue').click()
  await expect(page.getByTestId('screen-about-you')).toBeVisible()
}

/** Draws a line on the pad, once the sheet has finished sliding up. */
async function sign(page: Page) {
  const canvas = page.getByTestId('signature-pad-canvas')
  let box = await canvas.boundingBox()
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(50)
    const next = await canvas.boundingBox()
    if (box && next && Math.abs(next.y - box.y) < 0.5) break
    box = next
  }
  if (!box) throw new Error('no signature pad')
  await page.mouse.move(box.x + 200, box.y + 300)
  await page.mouse.down()
  await page.mouse.move(box.x + 400, box.y + 200, { steps: 8 })
  await page.mouse.move(box.x + 550, box.y + 320, { steps: 8 })
  await page.mouse.up()
}

test('happy path: Mark Toonen from bell to room key', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')

  await expect(page.getByTestId('booking-name')).toHaveText('Mark Toonen')
  await expect(page.getByText('1 dog')).toBeVisible()
  await expect(page.getByText('€40')).toBeVisible()

  await page.getByTestId('booking-continue').click()
  await fillDataCollection(page)
  await page.getByTestId('green-no').click()
  await page.getByTestId('overview-continue').click()
  await page.getByTestId('payment-simulate').click()
  await expect(page.getByTestId('payment-simulate')).toHaveAttribute('data-state', 'paid')
  await page.getByTestId('payment-continue').click()
  await page.getByTestId('room-key-encode').click()

  // One card is enough → the paw holds up the key, then the rest comes in.
  await expect(page.getByTestId('screen-another-key')).toBeVisible()
  await page.getByTestId('another-key-no').click()
  await expect(page.getByTestId('screen-end')).toBeVisible()
  await expect(page.getByTestId('key-ready-title')).toHaveAccessibleName('Your key is ready')
  await expect(page.getByTestId('key-ready-qr')).toBeVisible({ timeout: 8000 })

  // Finalize ends the check-in and goes back to the bell, ready for the next guest.
  await page.getByTestId('key-ready-finalize').click()
  await expect(page.getByTestId('screen-intro')).toBeVisible()
})

test('a second key: the encoder once more, then "Your keys are ready"', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Rossi')
  await page.getByTestId('booking-continue').click()
  await fillDataCollection(page)
  await page.getByTestId('green-yes').click()
  await page.getByTestId('overview-continue').click()
  await expect(page.getByRole('heading', { name: 'Let’s get your room key' })).toBeVisible()
  await page.getByTestId('room-key-encode').click()

  await expect(page.getByTestId('screen-another-key')).toBeVisible()
  await expect(page.getByTestId('screen-another-key').getByTestId('top-bar-back')).toHaveCount(0)
  await page.getByTestId('another-key-yes').click()

  await expect(page.getByRole('heading', { name: 'You know the drill by now' })).toBeVisible()
  await page.getByTestId('room-key-encode').click()
  await expect(page.getByTestId('screen-end')).toBeVisible()
  await expect(page.getByTestId('key-ready-title')).toHaveAccessibleName('Your keys are ready')
})

test('prepaid guest skips Payment', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Rossi')
  await page.getByTestId('booking-continue').click()
  await fillDataCollection(page)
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
  await openBellScreen(page)
  await page.getByTestId('intro-language-de').click()
  // The title stays English; the bell's PRESS label is translated.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Ring to/)
  await expect(page.getByTestId('screen-intro')).toContainText('Drücken')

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
  await openBellScreen(page)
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
  await fillDataCollection(page)
  await page.getByTestId('green-no').click()
  await page.getByTestId('overview-continue').click()
  await page.getByTestId('payment-simulate').click()
  await expect(page.getByTestId('payment-instruction')).toHaveText('Your payment was declined. Please try again.')
  // Tapping the terminal again retries.
  await expect(page.getByTestId('payment-simulate')).toBeEnabled()
  await expect(page.getByTestId('screen-payment')).toHaveCount(1)
})

test('the canvas fills the iPad Air screen 1:1', async ({ page }) => {
  await page.goto('/')
  const box = await page.getByTestId('canvas').boundingBox()
  expect(box).toEqual({ x: 0, y: 0, width: 820, height: 1180 })
})

test.describe('home-screen app on iPad (status bar quirk)', () => {
  // iPadOS reports a window ~32 pt shorter than the screen in standalone mode.
  test.use({ viewport: { width: 820, height: 1148 }, screen: { width: 820, height: 1180 } })

  test('the canvas still fills the whole screen 1:1, without fixed page layers', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }))
    await page.goto('/')
    const box = await page.getByTestId('canvas').boundingBox()
    expect(box).toEqual({ x: 0, y: 0, width: 820, height: 1180 })
    // iOS 26 doesn't draw position: fixed layers in the bottom strip, so none of the page layers may be fixed.
    const fixed = await page.evaluate(() =>
      ['html', 'body', '#root', '[data-testid="canvas"]'].map((selector) => {
        const element = document.querySelector(selector)
        const own = element ? getComputedStyle(element).position : ''
        const parent = element?.parentElement ? getComputedStyle(element.parentElement).position : ''
        return own === 'fixed' || (selector.includes('canvas') && parent === 'fixed')
      }),
    )
    expect(fixed).toEqual([false, false, false, false])
  })

  test('long forms: at the end, the button sits 50 px from the screen bottom', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }))
    await startCheckIn(page)
    await findBooking(page, 'Toonen')
    await page.getByTestId('booking-continue').click()
    await page.getByTestId('billing-invoice-company').click()
    await page.getByTestId('screen-billing-scroll-indicator').click()
    await expect
      .poll(async () => {
        const button = await page.getByTestId('billing-continue').boundingBox()
        return Math.round((button?.y ?? 0) + (button?.height ?? 0))
      })
      .toBe(1180 - 50)
  })
})

test('Billing: tapping the name asks first, then splits it into two fields', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()

  await expect(page.getByTestId('billing-guest-name')).toContainText('Mark Toonen')
  await page.getByTestId('billing-guest-name').click()
  await page.getByTestId('change-name-cancel').click()
  await expect(page.getByTestId('billing-first-name')).toHaveCount(0)

  await page.getByTestId('billing-guest-name').click()
  await page.getByTestId('change-name-confirm').click()
  await expect(page.getByTestId('billing-first-name')).toHaveValue('Mark')
  await expect(page.getByTestId('billing-first-name')).toBeFocused()
  await expect(page.getByTestId('billing-last-name')).toHaveValue('Toonen')
})

test('Billing: Continue points out what is missing; A company asks for the company name', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()

  await page.getByTestId('billing-continue').click()
  await expect(page.getByText('Please fill this in.')).toBeVisible() // email
  await expect(page.getByText('Please choose one.')).toBeVisible()

  await page.getByTestId('billing-email').fill('mark@')
  await expect(page.getByText('Please check your email address.')).toBeVisible()

  await page.getByTestId('billing-invoice-company').click()
  await expect(page.getByTestId('billing-company-name')).toBeVisible()
  await expect(page.getByTestId('billing-vat')).toBeVisible()
  await expect(page.getByTestId('screen-billing')).toHaveCount(1) // still here
})

test('dropdown narrows as you type and shows the chosen country', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await page.getByTestId('billing-invoice-myself').click()

  await page.getByTestId('billing-country').click()
  const list = page.getByTestId('billing-country-list')
  expect(await list.getByRole('option').count()).toBeGreaterThan(200)
  await page.keyboard.type('germ')
  await expect(list.getByRole('option')).toHaveText(['Germany'])
  await list.getByRole('option', { name: 'Germany' }).click()
  await expect(list).toHaveCount(0)
  await expect(page.getByTestId('billing-country')).toHaveValue('Germany')
})

test('date of birth hops from day to month to year', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await fillBilling(page)

  await page.getByTestId('about-you-dob').click({ position: { x: 400, y: 32 } }) // beside the parts → day
  await expect(page.getByTestId('about-you-dob-day')).toBeFocused()
  await page.keyboard.type('5')
  await expect(page.getByTestId('about-you-dob-day')).toHaveValue('05')
  await expect(page.getByTestId('about-you-dob-month')).toBeFocused()
  await page.keyboard.type('1')
  await page.keyboard.type('2')
  await expect(page.getByTestId('about-you-dob-year')).toBeFocused()
  await page.keyboard.press('Backspace') // empty year → back into the month
  await expect(page.getByTestId('about-you-dob-month')).toHaveValue('1')
  await page.keyboard.type('2')
  await page.keyboard.type('1985')
  await expect(page.getByTestId('about-you-dob-year')).toHaveValue('1985')
})

test('signature: required, recolour and rethicken after drawing, reset', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await page.keyboard.press('Shift+D')
  await page.getByRole('button', { name: 'Fill in test details' }).click()
  await page.getByTestId('billing-continue').click()
  await page.getByTestId('about-you-continue').click()

  await expect(page.getByTestId('signature-sheet')).toContainText('Signature from Mark')
  await page.getByTestId('signature-submit').click()
  await expect(page.getByText('Please sign here first')).toBeVisible()

  const pad = page.getByTestId('signature-pad')
  await sign(page)
  await expect(pad).toHaveAttribute('data-strokes', '1')
  await expect(pad).toHaveAttribute('data-width', '4')

  await page.getByTestId('signature-pad-ink-blue').click()
  await page.getByTestId('signature-pad-thickness').click()
  await page.getByTestId('signature-pad-width-8').click()
  await expect(pad).toHaveAttribute('data-ink', 'blue')
  await expect(pad).toHaveAttribute('data-width', '8')
  await expect(pad).toHaveAttribute('data-strokes', '1') // same signature, new look

  await page.getByTestId('signature-pad-reset').click()
  await expect(pad).toHaveAttribute('data-strokes', '0')

  await sign(page)
  await page.getByTestId('signature-submit').click()
  await expect(page.getByTestId('screen-green-option')).toBeVisible()
})

test('long forms scroll: indicator, condensed top bar, button 80 px below the form', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()

  const screen = page.getByTestId('screen-billing')
  const scroller = page.getByTestId('screen-billing-scroller')
  const indicator = page.getByTestId('screen-billing-scroll-indicator')
  const topBar = screen.getByTestId('top-bar')

  // "Myself": the form fits, so nothing scrolls and there's no indicator or blur.
  await expect(indicator).toHaveAttribute('data-visible', 'false')
  await expect(screen.getByTestId('top-bar-blur')).toHaveCount(0)

  // "A company" makes it taller than the screen.
  await page.getByTestId('billing-invoice-company').click()
  await scroller.evaluate((element) => element.scrollTo(0, 0))
  await expect(indicator).toHaveAttribute('data-visible', 'true')
  await expect(screen.getByTestId('top-bar-blur')).toHaveCount(1)
  await expect(topBar).toHaveAttribute('data-condensed', 'false')

  // The stepper slides under the top bar → the subtitle appears.
  await scroller.evaluate((element) => element.scrollTo(0, 200))
  await expect(topBar).toHaveAttribute('data-condensed', 'true')
  await expect(screen.getByTestId('top-bar-subtitle')).toHaveText('Billing')

  // Tapping the indicator scrolls to the end: the button sits 50 px from the bottom.
  await indicator.click()
  await expect(indicator).toHaveAttribute('data-visible', 'false')
  await expect
    .poll(async () => {
      const button = await page.getByTestId('billing-continue').boundingBox()
      return Math.round((button?.y ?? 0) + (button?.height ?? 0))
    })
    .toBe(1180 - 50)
})

test('opening the keyboard never zooms the canvas out', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await page.getByTestId('billing-email').focus()
  // iOS 26 shrinks the reported window when the keyboard opens.
  await page.setViewportSize({ width: 820, height: 700 })
  await page.waitForTimeout(200)
  const box = await page.getByTestId('canvas').boundingBox()
  expect(box?.width).toBe(820)
  expect(box?.height).toBe(1180)
})

test.describe('home-screen app: keyboard', () => {
  test.use({ viewport: { width: 820, height: 1148 }, screen: { width: 820, height: 1180 } })

  test('the canvas stays 1:1 when the window shrinks for the keyboard', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }))
    await startCheckIn(page)
    await page.getByTestId('find-booking-last-name').focus()
    await page.setViewportSize({ width: 820, height: 700 })
    await page.waitForTimeout(200)
    const box = await page.getByTestId('canvas').boundingBox()
    expect(box).toEqual({ x: 0, y: 0, width: 820, height: 1180 })
  })
})

test('payment overview, help sheet, success and room key', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await fillDataCollection(page)

  // Green option: either answer moves on.
  await expect(page.getByTestId('screen-green-option')).toContainText('Make a toast')
  await page.getByTestId('green-yes').click()

  // The receipt lists the booking and the amount due.
  const receipt = page.getByTestId('payment-receipt')
  await expect(page.getByTestId('payment-due')).toHaveText('€40')
  await expect(receipt).toContainText('Loft room (2 nights)')
  await expect(receipt).toContainText('City Tax (2 persons)')
  await page.getByTestId('overview-continue').click()

  // "I need help" opens the help sheet; tapping the terminal pays (demo).
  await page.getByTestId('payment-help').click()
  await expect(page.getByTestId('help-sheet')).toBeVisible()
  await page.getByTestId('info-sheet-ok').click()
  await expect(page.getByTestId('help-sheet')).toHaveCount(0)
  await page.getByTestId('payment-simulate').click()
  await expect(page.getByText('Payment successful')).toBeVisible()
  await page.getByTestId('payment-continue').click()

  // Room key: no back button, help available, tapping the tray encodes and finishes.
  await expect(page.getByTestId('screen-room-key')).toBeVisible()
  await expect(page.getByTestId('screen-room-key').getByTestId('top-bar-back')).toHaveCount(0)
  await page.getByTestId('room-key-help').click()
  await expect(page.getByTestId('help-sheet')).toBeVisible()
  await page.getByTestId('info-sheet-close').click()
  await page.getByTestId('room-key-encode').click()
  await expect(page.getByTestId('screen-another-key')).toBeVisible()
})

test('Intro flags: British first; a language from the sheet replaces the third flag, also in the menu', async ({ page }) => {
  await openBellScreen(page)
  const flags = page.getByTestId(/^intro-language-(?!more)/)
  await expect(flags).toHaveCount(3)
  await expect(flags.first()).toHaveAttribute('data-testid', 'intro-language-en')

  await page.getByTestId('intro-language-more').click()
  await page.getByTestId('language-sheet').getByRole('button', { name: 'Nederlands' }).click()
  await expect(page.getByTestId('intro-language-nl')).toBeVisible()
  await expect(page.getByTestId('intro-language-it')).toHaveCount(0)
  await expect(flags.nth(2)).toHaveAttribute('data-testid', 'intro-language-nl')

  await page.getByTestId('intro-start').click()
  await page.getByTestId('top-bar-language').click()
  await expect(page.getByTestId('language-menu')).toContainText('Nederlands')
  await expect(page.getByTestId('language-menu')).not.toContainText('Italiano')
})

/** Counts wiggles per element: every time the wiggle class is added, it's tallied on the element (data-wiggles). */
async function countWiggles(page: Page) {
  await page.addInitScript(() => {
    const original = DOMTokenList.prototype.add
    DOMTokenList.prototype.add = function (this: DOMTokenList, ...tokens: string[]) {
      original.apply(this, tokens)
      if (!tokens.includes('field-wiggle')) return
      for (const element of document.querySelectorAll<HTMLElement>('.field-wiggle')) {
        if (element.classList === this) element.dataset.wiggles = String(Number(element.dataset.wiggles ?? 0) + 1)
      }
    }
  })
}

test('error wiggle: only on Continue, on every tap, only the box', async ({ page }) => {
  await countWiggles(page)
  await startCheckIn(page)
  const box = page.getByTestId('find-booking-last-name').locator('xpath=..')
  await page.getByTestId('find-booking-submit').click()
  await expect(box).toHaveAttribute('data-wiggles', '1')
  // Again on the next tap.
  await page.getByTestId('find-booking-submit').click()
  await expect(box).toHaveAttribute('data-wiggles', '2')
  // Only the box moves: the label has no wiggle.
  await expect(page.getByText('Last name', { exact: true })).not.toHaveAttribute('data-wiggles', /.*/)

  // Billing: Continue wiggles the email box; a field that appears later with an error doesn't.
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await page.getByTestId('billing-continue').click()
  const emailBox = page.getByTestId('billing-email').locator('xpath=..')
  await expect(emailBox).toHaveAttribute('data-wiggles', '1')
  await page.getByTestId('billing-invoice-company').click()
  const companyBox = page.getByTestId('billing-company-name').locator('xpath=..')
  await expect(companyBox).toBeVisible()
  await page.waitForTimeout(300)
  await expect(companyBox).not.toHaveAttribute('data-wiggles', /.*/)
  // The next Continue wiggles it too.
  await page.getByTestId('billing-continue').click()
  await expect(companyBox).toHaveAttribute('data-wiggles', '1')
})

test('signature: the placeholder fades out as soon as the finger touches the pad', async ({ page }) => {
  await startCheckIn(page)
  await findBooking(page, 'Toonen')
  await page.getByTestId('booking-continue').click()
  await fillBilling(page)
  await page.getByTestId('about-you-nationality').click()
  await page.keyboard.type('nether')
  await page.keyboard.press('Enter')
  await page.keyboard.type('12041985')
  await page.getByTestId('about-you-continue').click()

  const canvas = page.getByTestId('signature-pad-canvas')
  await expect(canvas).toBeVisible()
  await page.waitForTimeout(600) // sheet slides up
  const box = await canvas.boundingBox()
  if (!box) throw new Error('no pad')
  const placeholder = page.getByTestId('signature-pad').locator('p').first()
  await expect(placeholder).toHaveCSS('opacity', '1')
  await page.mouse.move(box.x + 200, box.y + 300)
  await page.mouse.down()
  await expect(placeholder).toHaveCSS('opacity', '0') // still pressing
  await page.mouse.up()
})

test('walking away mid check-in: "Still with us?" counts 15 to 0, then the screensaver', async ({ page }) => {
  await page.clock.install()
  await startCheckIn(page)
  await page.keyboard.press('Shift+D')
  await page.getByTestId('demo-panel').getByRole('button', { name: /Idle timeout/ }).click()
  await page.getByTestId('demo-panel').getByRole('button', { name: 'Close' }).click()

  await page.clock.runFor(60_300)
  await expect(page.getByTestId('idle-count')).toHaveAttribute('aria-label', '15')
  await page.clock.runFor(5_000)
  await expect(page.getByTestId('idle-count')).toHaveAttribute('aria-label', '10')
  await page.clock.runFor(10_000)
  await expect(page.getByTestId('idle-count')).toHaveAttribute('aria-label', '0')
  await page.clock.runFor(1_000)
  await expect(page.getByTestId('screen-screensaver')).toHaveCount(1)
})

test('"I\'m still here" keeps the check-in going', async ({ page }) => {
  await page.clock.install()
  await startCheckIn(page)
  await page.keyboard.press('Shift+D')
  await page.getByTestId('demo-panel').getByRole('button', { name: /Idle timeout/ }).click()
  await page.getByTestId('demo-panel').getByRole('button', { name: 'Close' }).click()

  await page.clock.runFor(63_000)
  // Any touch dismisses the warning (it is already on its way out when the tap ends), so tap the spot directly.
  const box = await page.getByTestId('idle-stay').boundingBox()
  if (!box) throw new Error('no "I\'m still here" button')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.clock.runFor(30_000)
  await expect(page.getByTestId('screen-find-booking')).toHaveCount(1)
  await expect(page.getByTestId('screen-screensaver')).toHaveCount(0)
})
