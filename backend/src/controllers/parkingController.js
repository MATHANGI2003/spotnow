import ParkingListing from '../models/ParkingListing.js'
import { HttpError } from '../middleware/errorHandler.js'

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getListings(req, res, next) {
  try {
    const {
      search = '',
      q = '',
      city = '',
      maxPrice,
      maxDistance,
      type,
      evCharging,
      security,
      vehicleType,
      available,
      sort = 'distance',
    } = req.query

    const query = {}
    const searchTerm = (search || q).trim()

    if (searchTerm) {
      const regex = new RegExp(escapeRegex(searchTerm), 'i')
      query.$or = [
        { name: regex },
        { location: regex },
        { area: regex },
        { city: regex },
        { state: regex },
      ]
    }

    if (city && city !== 'All') {
      query.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i')
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const parsedPrice = Number(maxPrice)
      if (!Number.isNaN(parsedPrice) && parsedPrice >= 0) {
        query.pricePerHour = { $lte: parsedPrice }
      }
    }

    if (maxDistance !== undefined && maxDistance !== '') {
      const parsedDistance = Number(maxDistance)
      if (!Number.isNaN(parsedDistance) && parsedDistance >= 0) {
        query.distance = { $lte: parsedDistance }
      }
    }

    if (type && type !== 'All') {
      query.type = type
    }

    if (evCharging === 'true' || evCharging === true) {
      query.evCharging = true
    }

    if (security === 'true' || security === true) {
      query.security = true
    }

    if (vehicleType && vehicleType !== 'All') {
      query.vehicleTypes = vehicleType
    }

    if (available === 'true') {
      query.available = true
    } else if (available === 'false') {
      query.available = false
    }

    const sortOptions = {
      distance: { distance: 1, pricePerHour: 1 },
      'price-asc': { pricePerHour: 1, distance: 1 },
      'price-desc': { pricePerHour: -1, distance: 1 },
      rating: { rating: -1, reviewCount: -1 },
    }
    const sortStage = sortOptions[sort] || sortOptions.distance

    const [listings, cityAgg] = await Promise.all([
      ParkingListing.find(query).sort(sortStage),
      ParkingListing.aggregate([
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ])

    const cities = cityAgg.map((entry) => ({ city: entry._id, count: entry.count }))

    res.json({
      listings: listings.map((item) => item.toJSON()),
      total: listings.length,
      cities,
    })
  } catch (error) {
    next(error)
  }
}

export async function getCities(_req, res, next) {
  try {
    const cityAgg = await ParkingListing.aggregate([
      {
        $group: {
          _id: '$city',
          state: { $first: '$state' },
          count: { $sum: 1 },
          availableCount: { $sum: { $cond: ['$available', 1, 0] } },
          minPrice: { $min: '$pricePerHour' },
        },
      },
      { $sort: { _id: 1 } },
    ])

    res.json({
      cities: cityAgg.map((item) => ({
        city: item._id,
        state: item.state,
        count: item.count,
        availableCount: item.availableCount,
        minPrice: item.minPrice,
      })),
    })
  } catch (error) {
    next(error)
  }
}

export async function getListingById(req, res, next) {
  try {
    const { id } = req.params
    const listing = await ParkingListing.findOne({ id: id.trim() })

    if (!listing) {
      throw new HttpError(404, 'Parking space not found.')
    }

    res.json({ listing: listing.toJSON() })
  } catch (error) {
    next(error)
  }
}

export async function addListingReview(req, res, next) {
  try {
    const { id } = req.params
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
    const rating = Number(req.body?.rating)

    if (name.length < 2 || name.length > 60) {
      throw new HttpError(400, 'Please enter your name (2–60 characters).')
    }
    if (text.length < 5 || text.length > 500) {
      throw new HttpError(400, 'Please enter a review between 5 and 500 characters.')
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new HttpError(400, 'Rating must be a whole number from 1 to 5.')
    }

    const listing = await ParkingListing.findOne({ id: id.trim() })
    if (!listing) {
      throw new HttpError(404, 'Parking space not found.')
    }

    const formattedDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })

    const newReview = {
      id: Date.now(),
      name,
      rating,
      date: formattedDate,
      text,
    }

    const nextCount = listing.reviewCount + 1
    const nextRating = Number(
      ((listing.rating * listing.reviewCount + rating) / nextCount).toFixed(1),
    )

    listing.reviews.unshift(newReview)
    listing.reviewCount = nextCount
    listing.rating = Math.min(5, Math.max(1, nextRating))
    await listing.save()

    res.status(201).json({ listing: listing.toJSON(), review: newReview })
  } catch (error) {
    next(error)
  }
}
