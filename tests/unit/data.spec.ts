import { expect, test } from '@playwright/test'
import { formatMoney } from '../../src/models/money'
import { nights, outstandingCents } from '../../src/models/reservation'
import { useDemo } from '../../src/services/mocks/demoStore'
import { mockKeyCards, mockPayments, mockReservations } from '../../src/services/mocks/mockServices'
import { SAMPLE_BOOKINGS, toReservation } from '../../src/services/mocks/sampleBookings'

test.beforeEach(() => useDemo.getState().set({ fastMode: true, paymentOutcome: 'approve', keyCardOutcome: 'success' }))

const byName = (lastName: string) => toReservation(SAMPLE_BOOKINGS.find((s) => s.lastName === lastName)!)

test('sample booking references are unique', () => {
  const refs = SAMPLE_BOOKINGS.map((s) => s.reference)
  expect(new Set(refs).size).toBe(refs.length)
})

test('amounts match the scenarios', () => {
  expect(outstandingCents(byName('Toonen'))).toBe(4000) // €40 city tax, as in Figma 07
  expect(outstandingCents(byName('Murphy'))).toBe(4000)
  expect(outstandingCents(byName('Becker'))).toBe(960)
  expect(outstandingCents(byName('Rossi'))).toBe(0)
})

test('dates are relative to today', () => {
  const toonen = byName('Toonen')
  expect(toonen.checkIn.toDateString()).toBe(new Date().toDateString())
  expect(nights(toonen)).toBe(2)
  expect(toonen.pets).toBe(1)
})

test('search ignores case and finds duplicates', async () => {
  expect(await mockReservations.search('toonen')).toHaveLength(1)
  expect(await mockReservations.search('Jansen')).toHaveLength(2)
  expect(await mockReservations.search('Nobody')).toHaveLength(0)
  expect(await mockReservations.search('   ')).toHaveLength(0)
})

test('money: whole amounts without decimals, cents with', () => {
  expect(formatMoney(4000, 'en-GB')).toBe('€40')
  expect(formatMoney(960, 'de')).toMatch(/9,60/)
})

test('simulated payment follows the demo setting', async () => {
  useDemo.getState().set({ paymentOutcome: 'decline' })
  expect((await mockPayments.charge(100)).kind).toBe('declined')
  useDemo.getState().set({ paymentOutcome: 'cancel' })
  expect((await mockPayments.charge(100)).kind).toBe('cancelled')
  useDemo.getState().set({ paymentOutcome: 'approve' })
  expect((await mockPayments.charge(100)).kind).toBe('approved')
})

test('simulated key encoder follows the demo setting', async () => {
  expect(await mockKeyCards.encode('404', 2, () => {})).toEqual({ kind: 'success', cards: 2 })
  useDemo.getState().set({ keyCardOutcome: 'fail' })
  expect(await mockKeyCards.encode('404', 2, () => {})).toEqual({ kind: 'failed' })
})
