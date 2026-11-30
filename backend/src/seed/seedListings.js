import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import ParkingListing from '../models/ParkingListing.js'
import { seedListingsData } from './listingsData.js'

/**
 * Ensures all default Bengaluru and Chennai parking spaces exist in MongoDB.
 * Uses $setOnInsert by default so existing reviews/ratings are preserved.
 */
export async function ensureSeededListings({ force = false } = {}) {
  const operations = seedListingsData.map((listing) => ({
    updateOne: {
      filter: { id: listing.id },
      update: force ? { $set: listing } : { $setOnInsert: listing },
      upsert: true,
    },
  }))

  const result = await ParkingListing.bulkWrite(operations, { ordered: false })
  return {
    totalSeedListings: seedListingsData.length,
    inserted: result.upsertedCount || 0,
    modified: result.modifiedCount || 0,
  }
}

const isCliExecution =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (isCliExecution) {
  const force = process.argv.includes('--force')
  connectDB()
    .then(() => ensureSeededListings({ force }))
    .then((summary) => {
      console.log('Seeded SpotNow parking spaces:', summary)
      return mongoose.disconnect()
    })
    .catch((error) => {
      console.error('Failed to seed parking listings:', error)
      process.exit(1)
    })
}
