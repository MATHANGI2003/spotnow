const STORAGE_KEY = 'spotnow_parking_bookings'
const LATEST_BOOKING_KEY = 'spotnow_latest_booking_id'

export function getLocalTodayDateString(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function setLatestBookingId(bookingId, storage = window.localStorage) {
  try {
    if (bookingId) storage.setItem(LATEST_BOOKING_KEY, bookingId)
  } catch {
    // Ignore storage access restrictions
  }
}

export function getLatestBookingId(storage = window.localStorage) {
  try {
    return storage.getItem(LATEST_BOOKING_KEY) || null
  } catch {
    return null
  }
}

export function validateParkingBooking(form, listing, today = getLocalTodayDateString()) {
  const errors = {}
  const phoneDigits = form.phone.replace(/\D/g, '')
  const email = form.email.trim()

  if (!form.date) errors.date = 'Choose an entry date.'
  else if (form.date < today) errors.date = 'Entry date cannot be in the past.'
  if (!form.entryTime) errors.entryTime = 'Choose an entry time.'
  if (!form.duration || Number(form.duration) < 1) errors.duration = 'Choose a parking duration.'
  if (!form.vehicleType || !listing.vehicleTypes.includes(form.vehicleType)) errors.vehicleType = 'Choose a supported vehicle type.'
  if (form.registration.trim().length < 6) errors.registration = 'Enter a valid vehicle registration number.'
  if (form.customerName.trim().length < 2) errors.customerName = 'Enter the customer name.'
  if (phoneDigits.length < 10 || phoneDigits.length > 13) errors.phone = 'Enter a valid phone number with 10–13 digits.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address for your booking confirmation.'

  return errors
}

export function createMockBookingId(now = Date.now(), random = Math.random()) {
  return `SPN-${now.toString(36).toUpperCase()}-${Math.floor(random * 46656).toString(36).padStart(3, '0').toUpperCase()}`
}

export function saveParkingBooking(booking, storage = window.localStorage) {
  const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]')
  const existing = Array.isArray(parsed) ? parsed : []
  const bookings = existing.some((item) => item?.id === booking.id) ? existing : [...existing, booking]
  storage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  storage.setItem(LATEST_BOOKING_KEY, booking.id)
  return booking
}

export function getParkingBookings(storage = window.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    const seen = new Set()
    return parsed.filter((booking) => {
      if (!isValidBooking(booking) || seen.has(booking.id)) return false
      seen.add(booking.id)
      return true
    })
  } catch {
    return []
  }
}

export function getParkingBooking(bookingId, storage = window.localStorage) {
  try {
    const validBookings = getParkingBookings(storage)
    if (bookingId) return validBookings.find((booking) => booking.id === bookingId) || null
    const latestId = storage.getItem(LATEST_BOOKING_KEY)
    return validBookings.find((booking) => booking.id === latestId) || validBookings.at(-1) || null
  } catch {
    return null
  }
}

export const CANCELLATION_CUTOFF_HOURS = 2
const CANCELLATION_CUTOFF_MS = CANCELLATION_CUTOFF_HOURS * 60 * 60 * 1000

export function getBookingStatus(booking, now = new Date()) {
  if (booking?.status === 'cancelled') return 'cancelled'
  const start = getBookingStart(booking)
  if (!start) return 'confirmed'
  const end = new Date(start.getTime() + Number(booking.parking.duration) * 60 * 60 * 1000)
  if (now >= end) return 'completed'
  if (now >= start) return 'in-progress'
  return 'confirmed'
}

export function getCancelDeadline(booking) {
  const start = booking?.startAt ? new Date(booking.startAt) : getBookingStart(booking)
  if (!start || Number.isNaN(start.getTime())) return null
  return new Date(start.getTime() - CANCELLATION_CUTOFF_MS)
}

export function canCancelBooking(booking, now = new Date()) {
  if (getBookingStatus(booking, now) !== 'confirmed') return false
  const deadline = getCancelDeadline(booking)
  if (!deadline) return false
  return now.getTime() < deadline.getTime()
}

export function cancelParkingBooking(bookingId, storage = window.localStorage, cancelledAt = new Date().toISOString(), now = new Date()) {
  const bookings = getParkingBookings(storage)
  const target = bookings.find((booking) => booking.id === bookingId)
  if (!target || !canCancelBooking(target, now)) return null
  const updatedBooking = { ...target, status: 'cancelled', cancelledAt }
  storage.setItem(STORAGE_KEY, JSON.stringify(bookings.map((booking) => booking.id === bookingId ? updatedBooking : booking)))
  return updatedBooking
}

export function calculateExitTime(entryTime, duration) {
  if (!/^\d{2}:\d{2}$/.test(entryTime || '')) return 'Not available'
  const [hours, minutes] = entryTime.split(':').map(Number)
  const totalMinutes = hours * 60 + minutes + Number(duration || 0) * 60
  const dayOffset = Math.floor(totalMinutes / 1440)
  const exitHours = Math.floor((totalMinutes % 1440) / 60)
  const exitMinutes = totalMinutes % 60
  const time = new Date(2000, 0, 1, exitHours, exitMinutes).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  return `${time}${dayOffset ? ` (+${dayOffset} day${dayOffset > 1 ? 's' : ''})` : ''}`
}

export function calculateExitDateTime(date, entryTime, duration) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(entryTime || '')) return null
  const start = new Date(`${date}T${entryTime}:00`)
  const hours = Number(duration)
  if (Number.isNaN(start.getTime()) || !Number.isFinite(hours) || hours <= 0) return null
  const exit = new Date(start.getTime() + hours * 60 * 60 * 1000)
  const pad = (value) => String(value).padStart(2, '0')
  return {
    date: `${exit.getFullYear()}-${pad(exit.getMonth() + 1)}-${pad(exit.getDate())}`,
    time: `${pad(exit.getHours())}:${pad(exit.getMinutes())}`,
  }
}

function isValidBooking(booking) {
  return Boolean(
    booking && typeof booking === 'object' &&
    booking.id && booking.listingId && booking.listing?.name && booking.listing?.location &&
    booking.parking?.date && booking.parking?.entryTime && Number(booking.parking?.duration) > 0 &&
    booking.parking?.vehicleType && booking.parking?.registration &&
    booking.customer?.name && booking.customer?.phone &&
    Number.isFinite(booking.price?.parkingFee) && Number.isFinite(booking.price?.total)
  )
}

function getBookingStart(booking) {
  const date = booking?.parking?.date
  const time = booking?.parking?.entryTime
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(time || '')) return null
  const start = new Date(`${date}T${time}:00`)
  return Number.isNaN(start.getTime()) ? null : start
}

export { STORAGE_KEY as PARKING_BOOKINGS_STORAGE_KEY, LATEST_BOOKING_KEY as LATEST_PARKING_BOOKING_STORAGE_KEY }
