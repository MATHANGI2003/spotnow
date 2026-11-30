import { Router } from 'express'
import {
  addListingReview,
  getCities,
  getListingById,
  getListings,
} from '../controllers/parkingController.js'

const router = Router()

router.get('/', getListings)
router.get('/cities', getCities)
router.get('/:id', getListingById)
router.post('/:id/reviews', addListingReview)

export default router
