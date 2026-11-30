import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CalendarX2 } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import ParkingBookingForm from '../components/parking/ParkingBookingForm'
import ParkingBookingSummary from '../components/parking/ParkingBookingSummary'
import { parkingListings as fallbackListings } from '../data/parkingListings'
import { ApiError, createBooking, fetchListingById } from '../utils/parkingApi'
import { getLocalTodayDateString, setLatestBookingId, validateParkingBooking } from '../utils/parkingBooking'
import { calculateParkingPrice } from '../utils/parkingPricing'

export default function ParkingBookingPage() {
  const { state } = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const targetListingId = state?.listingId || searchParams.get('listingId') || ''
  const today = getLocalTodayDateString()

  const [listing, setListing] = useState(
    () => state?.listing || fallbackListings.find((item) => item.id === targetListingId) || null,
  )
  const [loadingListing, setLoadingListing] = useState(() => Boolean(targetListingId && !state?.listing))

  const [form, setForm] = useState({
    date: state?.booking?.date || today,
    entryTime: state?.booking?.entryTime || '09:00',
    duration: state?.booking?.duration || '2',
    vehicleType: state?.booking?.vehicleType || listing?.vehicleTypes[0] || 'Car',
    registration: '',
    customerName: '',
    phone: '',
    email: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [storageError, setStorageError] = useState('')
  const isSubmitting = useRef(false)

  useEffect(() => {
    if (!targetListingId) {
      setLoadingListing(false)
      return undefined
    }

    const controller = new AbortController()
    let active = true
    setLoadingListing(true)

    fetchListingById(targetListingId, controller.signal)
      .then((data) => {
        if (active && data?.listing) setListing(data.listing)
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || !active) return
        if (error?.status === 404) setListing(null)
      })
      .finally(() => {
        if (active) setLoadingListing(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [targetListingId])

  useEffect(() => {
    if (listing?.vehicleTypes?.length && !listing.vehicleTypes.includes(form.vehicleType)) {
      setForm((current) => ({ ...current, vehicleType: listing.vehicleTypes[0] }))
    }
  }, [listing, form.vehicleType])

  if (loadingListing && !listing) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar page="parking" />
        <main className="grid min-h-[75vh] place-items-center pt-28 text-sm font-extrabold text-brand">
          Loading booking form…
        </main>
      </div>
    )
  }

  if (!listing) return <MissingBookingState />

  const price = calculateParkingPrice(listing.pricePerHour, form.duration)

  const handleFieldChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
    setStorageError('')
  }

  const handleConfirm = async () => {
    if (isSubmitting.current) return
    const validationErrors = validateParkingBooking(form, listing)
    setErrors(validationErrors)
    setStorageError('')
    if (Object.keys(validationErrors).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    isSubmitting.current = true
    setLoading(true)

    try {
      const response = await createBooking({
        listingId: listing.id,
        date: form.date,
        entryTime: form.entryTime,
        duration: Number(form.duration),
        vehicleType: form.vehicleType,
        registration: form.registration.trim().toUpperCase(),
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      })

      const createdBooking = response.booking
      setLatestBookingId(createdBooking.id)
      navigate(`/parking/confirmation?bookingId=${encodeURIComponent(createdBooking.id)}`, {
        state: { bookingId: createdBooking.id, booking: createdBooking },
      })
    } catch (error) {
      isSubmitting.current = false
      setLoading(false)
      if (error instanceof ApiError && error.errors && Object.keys(error.errors).length) {
        setErrors(error.errors)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      setStorageError(error?.message || 'The booking could not be saved. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar page="parking" />
      <main className="pb-20 pt-32 sm:pt-38">
        <div className="page-shell">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl">
            <Link to={`/parking/${listing.id}`} className="inline-flex items-center gap-2 text-sm font-extrabold text-brand hover:underline"><ArrowLeft size={16} />Back to parking details</Link>
            <p className="eyebrow mt-8">Complete your reservation</p>
            <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.04] tracking-[-.055em] sm:text-5xl lg:text-6xl">Review the details, then you’re set.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">Reserve your bay in seconds. Your booking ID is stored in SpotNow and payable on arrival.</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }} className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
            <ParkingBookingForm listing={listing} form={form} errors={errors} onChange={handleFieldChange} />
            <ParkingBookingSummary
              listing={listing}
              form={form}
              price={price}
              loading={loading}
              disabled={!listing.available}
              storageError={storageError || (!listing.available ? `${listing.name} is currently full and cannot accept new reservations.` : '')}
              onConfirm={handleConfirm}
            />
          </motion.div>
        </div>
      </main>
      <Footer page="parking" />
    </div>
  )
}

function MissingBookingState() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar page="parking" />
      <main className="page-shell flex min-h-screen items-center justify-center py-32">
        <div className="max-w-xl rounded-[2rem] bg-white p-8 text-center shadow-xl shadow-brand/10 sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand/10 text-brand"><CalendarX2 size={27} /></span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-[-.045em]">Choose a parking space first.</h1>
          <p className="mt-4 leading-7 text-muted">Your selected space and parking time weren’t available. Return to parking discovery and reserve a listing to continue.</p>
          <Link to="/parking" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-brand px-6 text-sm font-extrabold text-white">Browse parking spaces</Link>
        </div>
      </main>
    </div>
  )
}
