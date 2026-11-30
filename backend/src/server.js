import 'dotenv/config'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { connectDB } from './config/db.js'
import { ensureSeededListings } from './seed/seedListings.js'
import { getEmailProviderInfo } from './utils/emailService.js'

const PORT = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI)
    console.log('Connected to MongoDB (SpotNow)')

    const seedSummary = await ensureSeededListings()
    console.log(
      `Parking spaces ready (${seedSummary.totalSeedListings} total seed spaces, ${seedSummary.inserted} newly inserted).`,
    )

    const app = createApp()
    const emailInfo = getEmailProviderInfo()
    const server = app.listen(PORT, () => {
      console.log(`SpotNow backend listening on http://localhost:${PORT}`)
      console.log(
        emailInfo.isLive
          ? `Booking emails enabled via ${emailInfo.provider} (${emailInfo.from}).`
          : 'Booking emails are not configured. Add Gmail SMTP settings in backend/.env.',
      )
    })

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Closing server and MongoDB connection...`)
      server.close(async () => {
        await mongoose.disconnect()
        process.exit(0)
      })
    }

    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('Failed to start SpotNow backend:', error)
    process.exit(1)
  }
}

startServer()
