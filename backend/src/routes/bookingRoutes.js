import { Router } from 'express'
import {
  cancelBooking,
  createBooking,
  getBookingById,
  getBookings,
  resendBookingEmail,
} from '../controllers/bookingController.js'

const router = Router()

router.get('/', getBookings)
router.get('/:id', getBookingById)
router.post('/', createBooking)
router.post('/:id/resend-email', resendBookingEmail)
router.patch('/:id/cancel', cancelBooking)
router.post('/:id/cancel', cancelBooking)

export default router
