import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Share2, Star, X } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import ParkingBookingPanel from '../components/parking/ParkingBookingPanel'
import ParkingFeatures from '../components/parking/ParkingFeatures'
import ParkingGallery from '../components/parking/ParkingGallery'
import ParkingLocation from '../components/parking/ParkingLocation'
import ParkingReviews from '../components/parking/ParkingReviews'
import { parkingListings as fallbackListings } from '../data/parkingListings'
import { fetchListingById } from '../utils/parkingApi'
import { getLocalTodayDateString } from '../utils/parkingBooking'
import { calculateParkingPrice } from '../utils/parkingPricing'

export default function ParkingDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const today = getLocalTodayDateString()
  const [listing, setListing] = useState(() => fallbackListings.find((item) => item.id === id) || null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [shareLabel, setShareLabel] = useState('Share')
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false)
  const [booking, setBooking] = useState({ date: today, entryTime: '09:00', duration: '2', vehicleType: listing?.vehicleTypes[0] || 'Car' })

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)

    fetchListingById(id, controller.signal)
      .then((data) => {
        if (!active) return
        if (data?.listing) setListing(data.listing)
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || !active) return
        if (error?.status === 404) {
          setListing(null)
        } else {
          setListing(fallbackListings.find((item) => item.id === id) || null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [id])

  useEffect(() => {
    if (listing?.vehicleTypes?.length && !listing.vehicleTypes.includes(booking.vehicleType)) {
      setBooking((current) => ({ ...current, vehicleType: listing.vehicleTypes[0] }))
    }
  }, [listing, booking.vehicleType])

  if (loading && !listing) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar page="parking" />
        <main className="grid min-h-[75vh] place-items-center pt-28 text-sm font-extrabold text-brand">
          Loading parking space details…
        </main>
      </div>
    )
  }

  if (!listing) {
    return <NotFound />
  }

  const price = calculateParkingPrice(listing.pricePerHour, booking.duration)

  const handleShare = async () => {
    const shareData = { title: listing.name, text: `View ${listing.name} on SpotNow`, url: window.location.href }
    try {
      if (navigator.share) await navigator.share(shareData)
      else await navigator.clipboard.writeText(window.location.href)
      setShareLabel(navigator.share ? 'Shared' : 'Link copied')
      window.setTimeout(() => setShareLabel('Share'), 1800)
    } catch {
      setShareLabel('Share')
    }
  }

  const handleReserve = (calculatedPrice = price) => {
    if (!listing.available) return
    navigate(`/parking/booking?listingId=${encodeURIComponent(listing.id)}`, {
      state: { listingId: listing.id, listingName: listing.name, listing, booking, price: calculatedPrice },
    })
  }

  return (
    <div className="min-h-screen bg-cream pb-24 lg:pb-0">
      <Navbar page="parking" />
      <main className="pt-30 sm:pt-34">
        <div className="page-shell">
          <div className="flex flex-col gap-6 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
              <Link to="/parking" className="text-sm font-extrabold text-brand hover:underline">Parking discovery</Link>
              <h1 className="mt-4 text-balance text-4xl font-extrabold leading-tight tracking-[-.055em] sm:text-5xl">{listing.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-bold">
                <span className="inline-flex items-center gap-1"><Star size={16} className="fill-orange text-orange" />{listing.rating}</span>
                <span className="text-muted">{listing.reviewCount} reviews</span>
                <span className="text-muted">{listing.location}</span>
              </div>
            </motion.div>
            <div className="flex gap-3">
              <button onClick={handleShare} className="detail-action"><Share2 size={17} />{shareLabel}</button>
              <motion.button whileTap={{ scale: 0.92 }} onClick={() => setSaved((current) => !current)} aria-pressed={saved} className={`detail-action ${saved ? 'bg-brand text-white' : ''}`}><motion.span animate={{ scale: saved ? [1, 1.25, 1] : 1 }}><Heart size={17} className={saved ? 'fill-current' : ''} /></motion.span>{saved ? 'Saved' : 'Save'}</motion.button>
            </div>
          </div>

          <ParkingGallery images={listing.galleryImages} name={listing.name} />

          <div className="grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
            <div className="min-w-0">
              <section className="pb-10">
                <p className="eyebrow">About this space</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-[-.045em]">Easy parking, right where you need it.</h2>
                <p className="mt-6 text-lg leading-8 text-muted">{listing.description}</p>
              </section>
              <ParkingFeatures listing={listing} />
              <section className="py-10">
                <h2 className="text-2xl font-extrabold tracking-[-.04em]">Access and parking conditions</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] bg-white p-6"><p className="font-extrabold">Getting in</p><p className="mt-3 text-sm leading-6 text-muted">{listing.accessInstructions}</p></div>
                  <div className="rounded-[1.5rem] bg-white p-6"><p className="font-extrabold">Good to know</p><p className="mt-3 text-sm leading-6 text-muted">{listing.conditions}</p></div>
                </div>
              </section>
              <ParkingLocation listing={listing} />
            </div>
            <ParkingBookingPanel listing={listing} booking={booking} onChange={setBooking} onReserve={handleReserve} className="hidden lg:sticky lg:top-28 lg:block" />
          </div>
          <ParkingReviews listing={listing} />
        </div>
      </main>
      <Footer page="parking" />

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 p-3 shadow-[0_-10px_30px_rgba(0,0,0,.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button onClick={() => setMobileBookingOpen(true)} className="min-w-0 flex-1 text-left"><span className="block text-xs font-bold text-muted">{booking.date} · {booking.duration} hr</span><span className="block text-lg font-extrabold">₹{price.total} total</span></button>
          <button disabled={!listing.available} onClick={() => handleReserve(price)} className="min-h-12 rounded-full bg-brand px-6 text-sm font-extrabold text-white disabled:bg-ink/25 disabled:text-ink/60">{listing.available ? 'Reserve' : 'Full'}</button>
        </div>
      </div>

      <AnimatePresence>
        {mobileBookingOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-end bg-ink/55 backdrop-blur-sm lg:hidden" onClick={() => setMobileBookingOpen(false)}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] bg-cream p-4" onClick={(event) => event.stopPropagation()}>
              <button onClick={() => setMobileBookingOpen(false)} className="ml-auto grid size-11 place-items-center rounded-full bg-white text-ink" aria-label="Close booking details"><X size={19} /></button>
              <ParkingBookingPanel listing={listing} booking={booking} onChange={setBooking} onReserve={handleReserve} className="mt-2 shadow-none" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function NotFound() {
  return <div className="min-h-screen bg-cream"><Navbar page="parking" /><main className="page-shell flex min-h-screen items-center justify-center py-32"><div className="rounded-[2rem] bg-white p-10 text-center"><h1 className="text-3xl font-extrabold">Parking space not found</h1><p className="mt-3 text-muted">This listing may no longer be available.</p><Link to="/parking" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-brand px-6 text-sm font-extrabold text-white">Browse parking</Link></div></main></div>
}
