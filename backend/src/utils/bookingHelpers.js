import crypto from 'node:crypto'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
export const CANCELLATION_CUTOFF_MS = 2 * 60 * 60 * 1000

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (+05:30).
 */
export function getIstDateString(now = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MS)
  const year = ist.getUTCFullYear()
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0')
  const day = String(ist.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses YYYY-MM-DD and HH:MM strictly as an IST (+05:30) timestamp.
 * Rejects impossible calendar dates like 2026-02-31.
 */
export function parseIstDateTime(dateStr, timeStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') || !/^\d{2}:\d{2}$/.test(timeStr || '')) {
    return null
  }

  const [year, month, day] = dateStr.split('-').map(Number)
  const [hours, minutes] = timeStr.split(':').map(Number)

  if (month < 1 || month > 12 || day < 1 || day > 31 || hours > 23 || minutes > 59) {
    return null
  }

  const checkDate = new Date(Date.UTC(year, month - 1, day))
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    return null
  }

  const parsed = new Date(`${dateStr}T${timeStr}:00+05:30`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/**
 * Validates an incoming booking payload against a parking listing.
 */
export function validateBookingPayload(body, listing, todayIst = getIstDateString()) {
  const errors = {}
  const date = typeof body?.date === 'string' ? body.date.trim() : ''
  const entryTime = typeof body?.entryTime === 'string' ? body.entryTime.trim() : ''
  const durationNum = Number(body?.duration)
  const vehicleType = typeof body?.vehicleType === 'string' ? body.vehicleType.trim() : ''
  const registration = typeof body?.registration === 'string' ? body.registration.trim() : ''
  const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : ''
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const phoneDigits = phone.replace(/\D/g, '')

  if (!date) {
    errors.date = 'Choose an entry date.'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !parseIstDateTime(date, '00:00')) {
    errors.date = 'Enter a valid entry date.'
  } else if (date < todayIst) {
    errors.date = 'Entry date cannot be in the past.'
  }

  if (!entryTime) {
    errors.entryTime = 'Choose an entry time.'
  } else if (!/^\d{2}:\d{2}$/.test(entryTime) || !parseIstDateTime('2030-01-01', entryTime)) {
    errors.entryTime = 'Enter a valid entry time.'
  }

  if (!Number.isFinite(durationNum) || durationNum < 1 || durationNum > 72) {
    errors.duration = 'Choose a parking duration between 1 and 72 hours.'
  }

  if (!vehicleType || !listing.vehicleTypes.includes(vehicleType)) {
    errors.vehicleType = 'Choose a supported vehicle type.'
  }

  if (registration.length < 6 || registration.length > 20) {
    errors.registration = 'Enter a valid vehicle registration number.'
  }

  if (customerName.length < 2 || customerName.length > 80) {
    errors.customerName = 'Enter the customer name.'
  }

  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    errors.phone = 'Enter a valid phone number with 10–13 digits.'
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address for your booking confirmation.'
  }

  return errors
}

export function createBookingId(now = Date.now()) {
  const timePart = now.toString(36).toUpperCase()
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `SPN-${timePart}-${randPart}`
}

export function getBookingStart(booking) {
  const start = booking?.startAt
    ? new Date(booking.startAt)
    : parseIstDateTime(booking?.parking?.date, booking?.parking?.entryTime)
  return !start || Number.isNaN(start.getTime()) ? null : start
}

export function getCancelDeadline(booking) {
  const start = getBookingStart(booking)
  if (!start) return null
  return new Date(start.getTime() - CANCELLATION_CUTOFF_MS)
}

export function canCancelBooking(booking, now = new Date()) {
  if (computeBookingStatus(booking, now) !== 'confirmed') return false
  const deadline = getCancelDeadline(booking)
  if (!deadline) return false
  return now.getTime() < deadline.getTime()
}

export function computeBookingStatus(booking, now = new Date()) {
  if (booking?.status === 'cancelled') return 'cancelled'

  const start = getBookingStart(booking)
  if (!start) return 'confirmed'

  const end = booking?.endAt
    ? new Date(booking.endAt)
    : new Date(start.getTime() + Number(booking?.parking?.duration || 0) * 60 * 60 * 1000)

  if (now >= end) return 'completed'
  if (now >= start) return 'in-progress'
  return 'confirmed'
}

export function serializeBooking(bookingDoc, now = new Date()) {
  const obj = typeof bookingDoc.toJSON === 'function' ? bookingDoc.toJSON() : { ...bookingDoc }
  const deadline = getCancelDeadline(obj)
  return {
    ...obj,
    computedStatus: computeBookingStatus(obj, now),
    canCancel: canCancelBooking(obj, now),
    cancelDeadline: deadline ? deadline.toISOString() : null,
  }
}
