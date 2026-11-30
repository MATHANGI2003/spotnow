import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { getDbStatus } from './config/db.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import bookingRoutes from './routes/bookingRoutes.js'
import parkingRoutes from './routes/parkingRoutes.js'
import { getEmailProviderInfo } from './utils/emailService.js'

export function createApp() {
  const app = express()

  const rawOrigins = process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.use(helmet())
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS.`))
      },
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '100kb' }))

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
