import Booking from '../models/Booking.js'
import ParkingListing from '../models/ParkingListing.js'
import { HttpError } from '../middleware/errorHandler.js'
import {
  canCancelBooking,
  computeBookingStatus,
  createBookingId,
  parseIstDateTime,
  serializeBooking,
  validateBookingPayload,
} from '../utils/bookingHelpers.js'
import { calculateParkingPrice } from '../utils/pricing.js'
import { sendBookingCancellationEmail, sendBookingReceiptEmail } from '../utils/emailService.js'

export async function getBookings(req, res, next) {
  try {
    const { status = 'all', search = '', sort = 'newest', city = '' } = req.query
    const sortOrder = sort === 'oldest' ? 1 : -1

    const dbBookings = await Booking.find({}).sort({ createdAt: sortOrder })
    const now = new Date()

    const serialized = dbBookings.map((doc) => serializeBooking(doc, now))

    const counts = {
      total: serialized.length,
      confirmed: serialized.filter((b) => b.computedStatus === 'confirmed').length,
      inProgress: serialized.filter((b) => b.computedStatus === 'in-progress').length,
      completed: serialized.filter((b) => b.computedStatus === 'completed').length,
      cancelled: serialized.filter((b) => b.computedStatus === 'cancelled').length,
    }

    const term = search.trim().toLowerCase()
    const cityFilter = city.trim().toLowerCase()

    const filtered = serialized.filter((booking) => {
      const matchesStatus = status === 'all' || booking.computedStatus === status
      const matchesCity =
        !cityFilter ||
        cityFilter === 'all' ||
        (booking.listing?.city || '').toLowerCase() === cityFilter ||
        (booking.listing?.location || '').toLowerCase().includes(cityFilter)
      const matchesSearch =
        !term ||
        [
          booking.id,
          booking.listing?.name,
          booking.listing?.location,
          booking.listing?.city,
          booking.parking?.registration,
          booking.customer?.name,
        ].some((val) => String(val || '').toLowerCase().includes(term))

      return matchesStatus && matchesCity && matchesSearch
    })

    res.json({
      bookings: filtered,
      counts,
    })
  } catch (error) {
    next(error)
  }
}

export async function getBookingById(req, res, next) {
  try {
    const { id } = req.params
    const booking = await Booking.findOne({ id: id.trim() })

    if (!booking) {
      throw new HttpError(404, 'Booking not found.')
    }

    res.json({ booking: serializeBooking(booking) })
  } catch (error) {
    next(error)
  }
}

export async function createBooking(req, res, next) {
  try {
    const listingId = typeof req.body?.listingId === 'string' ? req.body.listingId.trim() : ''
    if (!listingId) {
      throw new HttpError(400, 'Choose a parking space before creating a booking.')
    }

    const listing = await ParkingListing.findOne({ id: listingId })
    if (!listing) {
      throw new HttpError(404, 'Selected parking space was not found.')
    }

    if (!listing.available) {
      throw new HttpError(
        409,
        `${listing.name} is currently full and cannot accept new reservations.`,
      )
    }

    const errors = validateBookingPayload(req.body, listing)
    if (Object.keys(errors).length > 0) {
      throw new HttpError(400, 'Please check the booking details.', errors)
    }

    const date = req.body.date.trim()
    const entryTime = req.body.entryTime.trim()
    const duration = Number(req.body.duration)
    const vehicleType = req.body.vehicleType.trim()
    const registration = req.body.registration.trim().toUpperCase()
    const customerName = req.body.customerName.trim()
    const phone = req.body.phone.trim()
    const email = req.body.email.trim().toLowerCase()

    const startAt = parseIstDateTime(date, entryTime)
    if (!startAt) {
      throw new HttpError(400, 'Invalid entry date or time.', {
        date: 'Choose a valid entry date and time.',
      })
    }
    const endAt = new Date(startAt.getTime() + duration * 60 * 60 * 1000)

    // Prevent duplicate active reservation for the same vehicle at overlapping times
    const duplicateBooking = await Booking.findOne({
      listingId: listing.id,
      status: 'confirmed',
      'parking.registration': registration,
      startAt: { $lt: endAt },
      endAt: { $gt: startAt },
    })

    if (duplicateBooking) {
      throw new HttpError(
        409,
        `An active booking (${duplicateBooking.id}) already exists for ${registration} during this time window.`,
      )
    }

    // Check total slot capacity for the requested time window
    const overlappingCount = await Booking.countDocuments({
      listingId: listing.id,
      status: 'confirmed',
      startAt: { $lt: endAt },
      endAt: { $gt: startAt },
    })

    if (overlappingCount >= (listing.totalSlots || 30)) {
      throw new HttpError(
        409,
        `All ${listing.totalSlots || 30} bays at ${listing.name} are reserved for that time window.`,
      )
    }

    const price = calculateParkingPrice(listing.pricePerHour, duration)

    // Generate unique booking ID with collision safety
    let bookingId = createBookingId()
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const exists = await Booking.exists({ id: bookingId })
      if (!exists) break
      bookingId = createBookingId(Date.now() + attempt + 1)
    }

    const created = await Booking.create({
      id: bookingId,
      listingId: listing.id,
      listing: {
        name: listing.name,
        location: listing.location,
        city: listing.city,
        image: listing.image,
        pricePerHour: listing.pricePerHour,
      },
      parking: {
        date,
        entryTime,
        duration,
        vehicleType,
        registration,
      },
      customer: {
        name: customerName,
        phone,
        email,
      },
      price,
      startAt,
      endAt,
      status: 'confirmed',
    })

    const emailReceipt = await sendBookingReceiptEmail(created)
    created.emailReceipt = emailReceipt
    await created.save()

    res.status(201).json({ booking: serializeBooking(created) })
  } catch (error) {
    next(error)
  }
}

export async function resendBookingEmail(req, res, next) {
  try {
    const { id } = req.params
    const booking = await Booking.findOne({ id: id.trim() })

    if (!booking) {
      throw new HttpError(404, 'Booking not found.')
    }

    const emailReceipt =
      booking.status === 'cancelled'
        ? await sendBookingCancellationEmail(booking)
        : await sendBookingReceiptEmail(booking)

    booking.emailReceipt = emailReceipt
    await booking.save()

    res.json({ booking: serializeBooking(booking), emailReceipt })
  } catch (error) {
    next(error)
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params
    const booking = await Booking.findOne({ id: id.trim() })

    if (!booking) {
      throw new HttpError(404, 'Booking not found.')
    }

    const now = new Date()
    const currentStatus = computeBookingStatus(booking, now)
    if (currentStatus === 'cancelled') {
      throw new HttpError(409, 'This booking has already been cancelled.')
    }
    if (currentStatus !== 'confirmed') {
      throw new HttpError(
        409,
        `Cannot cancel a booking that is already ${currentStatus.replace('-', ' ')}.`,
      )
    }
    if (!canCancelBooking(booking, now)) {
      throw new HttpError(
        409,
        'Cancellation is closed within 2 hours of the scheduled entry time.',
      )
    }

    booking.status = 'cancelled'
    booking.cancelledAt = now
    booking.emailReceipt = await sendBookingCancellationEmail(booking)
    await booking.save()

    res.json({ booking: serializeBooking(booking, now) })
  } catch (error) {
    next(error)
  }
}
