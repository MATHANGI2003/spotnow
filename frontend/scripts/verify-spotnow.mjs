import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parkingListings } from '../src/data/parkingListings.js'
import {
  calculateExitDateTime,
  cancelParkingBooking,
  canCancelBooking,
  createMockBookingId,
  getBookingStatus,
  getParkingBooking,
  getParkingBookings,
  saveParkingBooking,
  validateParkingBooking,
} from '../src/utils/parkingBooking.js'
import { calculateParkingPrice } from '../src/utils/parkingPricing.js'

class MemoryStorage {
  #values = new Map()
  getItem(key) { return this.#values.get(key) ?? null }
  setItem(key, value) { this.#values.set(key, String(value)) }
}

const checks = []
function check(name, callback) {
  callback()
  checks.push(name)
}

const listing = parkingListings[0]
const validForm = {
  date: '2030-06-10',
  entryTime: '23:00',
  duration: '2',
  vehicleType: listing.vehicleTypes[0],
  registration: 'KA01AB1234',
  customerName: 'Asha Rao',
  phone: '9876543210',
  email: 'asha@example.com',
}

check('parking data has unique API-ready IDs', () => {
  assert.ok(parkingListings.length >= 4)
  assert.equal(new Set(parkingListings.map(({ id }) => id)).size, parkingListings.length)
  assert.ok(parkingListings.every(({ galleryImages }) => galleryImages.length === 4))
})

check('search and core filters match representative listings', () => {
  assert.ok(parkingListings.some(({ area }) => area.toLowerCase().includes('indiranagar')))
  assert.ok(parkingListings.some(({ city, area }) => city === 'Chennai' && area.toLowerCase().includes('t. nagar')))
  assert.ok(parkingListings.some(({ city, address }) => city === 'Chennai' && address.includes('Tamil Nadu')))
  assert.ok(parkingListings.filter(({ evCharging }) => evCharging).length > 0)
  assert.ok(parkingListings.filter(({ type }) => type === 'Open').length > 0)
  assert.ok(parkingListings.filter(({ vehicleTypes }) => vehicleTypes.includes('SUV')).length > 0)
})

check('price totals respond to duration', () => {
  assert.deepEqual(calculateParkingPrice(80, 2), { hours: 2, parkingFee: 160, platformFee: 13, serviceFee: 13, total: 173 })
  assert.ok(calculateParkingPrice(80, 4).total > calculateParkingPrice(80, 2).total)
})

check('booking validation accepts good data and rejects missing data', () => {
  assert.deepEqual(validateParkingBooking(validForm, listing, '2030-01-01'), {})
  assert.ok(Object.keys(validateParkingBooking({ ...validForm, phone: '', registration: '' }, listing, '2030-01-01')).length >= 2)
})

check('booking IDs are stable in format and distinct', () => {
  assert.match(createMockBookingId(123456, 0.25), /^SPN-[A-Z0-9]+-[A-Z0-9]{3}$/)
  assert.notEqual(createMockBookingId(123456, 0.25), createMockBookingId(123457, 0.25))
})

const storage = new MemoryStorage()
const price = calculateParkingPrice(listing.pricePerHour, validForm.duration)
const booking = {
  id: 'SPN-TEST-001',
  listingId: listing.id,
  listing: { name: listing.name, location: listing.location, image: listing.image, pricePerHour: listing.pricePerHour },
  parking: { date: validForm.date, entryTime: validForm.entryTime, duration: 2, vehicleType: validForm.vehicleType, registration: validForm.registration },
  customer: { name: validForm.customerName, phone: validForm.phone, email: validForm.email },
  price,
  status: 'confirmed',
  createdAt: '2030-06-01T10:00:00.000Z',
}

check('storage preserves bookings and prevents duplicate IDs', () => {
  saveParkingBooking(booking, storage)
  saveParkingBooking(booking, storage)
  assert.equal(getParkingBookings(storage).length, 1)
  assert.equal(getParkingBooking(null, storage)?.id, booking.id)
})

check('status and cancellation rules are time-aware', () => {
  assert.equal(getBookingStatus(booking, new Date('2030-06-10T22:00:00')), 'confirmed')
  assert.equal(getBookingStatus(booking, new Date('2030-06-10T23:30:00')), 'in-progress')
  assert.equal(getBookingStatus(booking, new Date('2030-06-11T01:00:00')), 'completed')
  assert.equal(canCancelBooking(booking, new Date('2030-06-10T20:59:00')), true)
  assert.equal(canCancelBooking(booking, new Date('2030-06-10T21:00:00')), false)
  const sixPmBooking = { ...booking, parking: { ...booking.parking, entryTime: '18:00' } }
  assert.equal(canCancelBooking(sixPmBooking, new Date('2030-06-10T15:59:00')), true)
  assert.equal(canCancelBooking(sixPmBooking, new Date('2030-06-10T16:00:00')), false)
  const cancelled = cancelParkingBooking(booking.id, storage, '2030-06-10T20:00:00.000Z')
  assert.equal(cancelled?.status, 'cancelled')
  assert.equal(getParkingBooking(booking.id, storage)?.status, 'cancelled')
})

check('exit timing crosses midnight correctly', () => {
  assert.deepEqual(calculateExitDateTime('2030-06-10', '23:00', 2), { date: '2030-06-11', time: '01:00' })
})

check('corrupted storage fails safely', () => {
  const corrupt = new MemoryStorage()
  corrupt.setItem('spotnow_parking_bookings', '{broken')
  assert.deepEqual(getParkingBookings(corrupt), [])
  assert.equal(getParkingBooking(null, corrupt), null)
})

const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8')
for (const route of ['/', '/parking', '/parking/booking', '/parking/confirmation', '/parking/:id', '/my-bookings']) assert.ok(app.includes(`path="${route}"`))
checks.push('all customer routes remain registered')

for (const name of checks) console.log(`✓ ${name}`)
console.log(`\n${checks.length} SpotNow verification checks passed.`)
