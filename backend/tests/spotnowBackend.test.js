import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import test from 'node:test'
import handler from '../src/app.js'
import { seedListingsData } from '../src/seed/listingsData.js'
import {
  canCancelBooking,
  computeBookingStatus,
  createBookingId,
  parseIstDateTime,
  validateBookingPayload,
} from '../src/utils/bookingHelpers.js'
import { calculateParkingPrice } from '../src/utils/pricing.js'
import {
  dispatchEmail,
  formatBookingReceiptEmail,
  getEmailProviderInfo,
} from '../src/utils/emailService.js'

test('serverless CORS preflight responds before backend initialization', async (t) => {
  const server = createServer((req, res) => handler(req, res))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  }))

  const { port } = server.address()
  const apiUrl = `http://127.0.0.1:${port}/api/bookings`
  const allowedOrigins = [
    'https://spotnow-pmwc.vercel.app',
    'https://spotnow-pmwc-e5j6sl2nb-mathangi2003s-projects.vercel.app',
  ]

  for (const origin of allowedOrigins) {
    const response = await fetch(apiUrl, {
      method: 'OPTIONS',
      headers: {
        Origin: origin,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    })

    assert.equal(response.status, 204)
    assert.equal(response.headers.get('access-control-allow-origin'), origin)
  }
})

test('seed data contains both Bengaluru and Chennai parking spaces with unique IDs', () => {
  const cities = new Set(seedListingsData.map((item) => item.city))
  assert.ok(cities.has('Bengaluru'))
  assert.ok(cities.has('Chennai'))

  const bengaluruCount = seedListingsData.filter((item) => item.city === 'Bengaluru').length
  const chennaiCount = seedListingsData.filter((item) => item.city === 'Chennai').length
  assert.ok(bengaluruCount >= 8)
  assert.ok(chennaiCount >= 8)

  const uniqueIds = new Set(seedListingsData.map((item) => item.id))
  assert.equal(uniqueIds.size, seedListingsData.length)
  assert.ok(
    seedListingsData
      .filter((item) => item.city === 'Chennai')
      .every((item) => item.address.includes('Tamil Nadu')),
  )
})

test('calculateParkingPrice computes subtotal, 8% platform fee, and total', () => {
  assert.deepEqual(calculateParkingPrice(70, 2), {
    hours: 2,
    parkingFee: 140,
    platformFee: 11,
    serviceFee: 11,
    total: 151,
  })
})

test('parseIstDateTime rejects impossible calendar dates and parses IST correctly', () => {
  assert.equal(parseIstDateTime('2026-02-30', '10:00'), null)
  assert.equal(parseIstDateTime('2026-11-29', '25:00'), null)
  const parsed = parseIstDateTime('2030-06-10', '09:30')
  assert.ok(parsed instanceof Date)
  assert.equal(parsed.toISOString(), '2030-06-10T04:00:00.000Z')
})

test('validateBookingPayload accepts valid Chennai booking and rejects invalid inputs', () => {
  const chennaiListing = seedListingsData.find((item) => item.city === 'Chennai')
  const validPayload = {
    date: '2030-06-10',
    entryTime: '10:00',
    duration: '2',
    vehicleType: chennaiListing.vehicleTypes[0],
    registration: 'TN09AB1234',
    customerName: 'Mathangi R',
    phone: '9876543210',
    email: 'mathangi@example.com',
  }

  assert.deepEqual(validateBookingPayload(validPayload, chennaiListing, '2030-01-01'), {})

  const invalid = validateBookingPayload(
    { ...validPayload, date: '2029-01-01', registration: 'TN1', phone: '123', email: 'invalid' },
    chennaiListing,
    '2030-01-01',
  )
  assert.ok(invalid.date)
  assert.ok(invalid.registration)
  assert.ok(invalid.phone)
  assert.ok(invalid.email)
})

test('createBookingId generates SPN-prefixed IDs and computeBookingStatus tracks lifecycle', () => {
  assert.match(createBookingId(1700000000000), /^SPN-[A-Z0-9]+-[A-F0-9]{4}$/)

  const sample = {
    status: 'confirmed',
    parking: { date: '2030-06-10', entryTime: '10:00', duration: 2 },
    startAt: parseIstDateTime('2030-06-10', '10:00'),
    endAt: parseIstDateTime('2030-06-10', '12:00'),
  }

  assert.equal(computeBookingStatus(sample, parseIstDateTime('2030-06-10', '09:00')), 'confirmed')
  assert.equal(computeBookingStatus(sample, parseIstDateTime('2030-06-10', '11:00')), 'in-progress')
  assert.equal(computeBookingStatus(sample, parseIstDateTime('2030-06-10', '12:00')), 'completed')
  assert.equal(
    computeBookingStatus({ ...sample, status: 'cancelled' }, parseIstDateTime('2030-06-10', '09:00')),
    'cancelled',
  )
})

test('email provider reports whether SMTP is configured', () => {
  const env = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    EMAIL_FROM: process.env.EMAIL_FROM,
  }

  try {
    process.env.SMTP_HOST = 'smtp.example.com'
    process.env.SMTP_USER = 'mathangik10@gmail.com'
    process.env.SMTP_PASSWORD = 'test-password'
    process.env.EMAIL_FROM = 'mathangik10@gmail.com'

    assert.deepEqual(getEmailProviderInfo(), {
      provider: 'smtp',
      isLive: true,
      from: 'mathangik10@gmail.com',
    })
  } finally {
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})

test('formatBookingReceiptEmail includes recipient, vehicle, slot, and invoice details', () => {
  const sampleBooking = {
    id: 'SPN-TEST-EMAIL1',
    listing: {
      name: 'Pondy Bazaar Multi-Level Parkade',
      location: 'Sir Thyagaraya Road, T. Nagar',
      pricePerHour: 70,
    },
    parking: {
      date: '2030-06-10',
      entryTime: '09:00',
      duration: 2,
      vehicleType: 'Car',
      registration: 'TN09AB1234',
    },
    customer: {
      name: 'Mathangi R',
      phone: '9876543210',
      email: 'mathangi@example.com',
    },
    price: {
      parkingFee: 140,
      platformFee: 11,
      total: 151,
    },
  }

  const emailText = formatBookingReceiptEmail(sampleBooking)
  assert.ok(emailText.includes('SpotNow Parking Booking Confirmation'))
  assert.ok(emailText.includes('SPN-TEST-EMAIL1'))
  assert.ok(emailText.includes('Mathangi R'))
  assert.ok(emailText.includes('mathangi@example.com'))
  assert.ok(emailText.includes('Pondy Bazaar Multi-Level Parkade'))
  assert.ok(emailText.includes('2030-06-10 at 09:00'))
  assert.ok(emailText.includes('2030-06-10 11:00'))
  assert.ok(emailText.includes('Car (TN09AB1234)'))
  assert.ok(emailText.includes('Total Payable: Rs.151'))
})

test('email delivery reports missing SMTP configuration', async () => {
  const env = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    EMAIL_FROM: process.env.EMAIL_FROM,
  }

  try {
    delete process.env.SMTP_HOST
    delete process.env.SMTP_USER
    delete process.env.SMTP_PASSWORD
    delete process.env.EMAIL_FROM

    const result = await dispatchEmail({
      to: 'customer@example.com',
      message: 'Booking confirmed',
      booking: { id: 'SPN-TEST-EMAIL1' },
    })
    assert.equal(result.status, 'failed')
    assert.equal(result.provider, 'smtp')
    assert.equal(result.to, 'customer@example.com')
    assert.match(result.error, /SMTP_HOST/)
  } finally {
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})

test('canCancelBooking enforces 2-hour cutoff before entry time (6 PM slot closes at 4 PM)', () => {
  const sixPmBooking = {
    status: 'confirmed',
    parking: { date: '2030-06-10', entryTime: '18:00', duration: 2 },
    startAt: parseIstDateTime('2030-06-10', '18:00'),
    endAt: parseIstDateTime('2030-06-10', '20:00'),
  }

  assert.equal(canCancelBooking(sixPmBooking, parseIstDateTime('2030-06-10', '15:59')), true)
  assert.equal(canCancelBooking(sixPmBooking, parseIstDateTime('2030-06-10', '16:00')), false)
  assert.equal(canCancelBooking(sixPmBooking, parseIstDateTime('2030-06-10', '17:30')), false)
})
