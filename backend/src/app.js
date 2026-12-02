import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { connectDB, getDbStatus } from './config/db.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import bookingRoutes from './routes/bookingRoutes.js'
import parkingRoutes from './routes/parkingRoutes.js'
import { ensureSeededListings } from './seed/seedListings.js'
import { getEmailProviderInfo } from './utils/emailService.js'

let seedPromise

async function prepareBackend() {
  await connectDB()

  if (!seedPromise) {
    seedPromise = ensureSeededListings().catch((error) => {
      seedPromise = undefined
      throw error
    })
  }

  await seedPromise
}

export function createApp() {
  const app = express()

  const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://spotnow-pmwc.vercel.app',
    ...(process.env.CORS_ORIGIN || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  ]

  app.use(helmet())
  app.use(
    cors({
      origin: (origin, callback) => {
        const isVercelPreviewOrigin =
          origin &&
          /^https:\/\/spotnow-pmwc-[a-z0-9-]+-mathangi2003s-projects\.vercel\.app$/i.test(
            origin,
          )
        if (
          !origin ||
          allowedOrigins.includes('*') ||
          allowedOrigins.includes(origin) ||
          isVercelPreviewOrigin
        ) {
          return callback(null, true)
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS.`))
      },
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '100kb' }))

  app.get('/', (_req, res) => {
    res.json({
      service: 'spotnow-backend',
      status: 'ok',
      health: '/api/health',
    })
  })

  app.get('/api/health', (_req, res) => {
    const dbStatus = getDbStatus()
    const ok = dbStatus === 'connected'
    const email = getEmailProviderInfo()
    res.status(ok ? 200 : 503).json({
      status: ok ? 'ok' : 'degraded',
      service: 'spotnow-backend',
      database: dbStatus,
      emailProvider: email.provider,
      emailLive: email.isLive,
      timestamp: new Date().toISOString(),
    })
  })

  app.use('/api/listings', parkingRoutes)
  app.use('/api/bookings', bookingRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

const app = createApp()

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return app(req, res)
  }

  try {
    await prepareBackend()
  } catch (error) {
    console.error('Failed to initialize SpotNow API:', error)
    return res.status(503).json({
      message: 'Backend initialization failed. Check MongoDB connectivity and Vercel environment variables.',
    })
  }

  return app(req, res)
}
