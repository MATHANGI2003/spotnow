import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarCheck2, CalendarX2, CircleParking, House, ListChecks, X } from 'lucide-react'
import { useLocation, useSearchParams } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import BookingCancellationModal from '../components/parking/BookingCancellationModal'
import ParkingConfirmationDetails from '../components/parking/ParkingConfirmationDetails'
import ParkingConfirmationSummary from '../components/parking/ParkingConfirmationSummary'
import Button from '../components/ui/Button'
import { cancelBookingById, fetchBookingById, resendBookingEmailById } from '../utils/parkingApi'
import { canCancelBooking, getBookingStatus, getLatestBookingId } from '../utils/parkingBooking'

export default function ParkingConfirmationPage() {
  const { state } = useLocation()
  const [searchParams] = useSearchParams()
  const targetBookingId = state?.bookingId || searchParams.get('bookingId') || getLatestBookingId()
  const [booking, setBooking] = useState(() => state?.booking || null)
  const [loading, setLoading] = useState(() => Boolean(!state?.booking && targetBookingId))
  const [now, setNow] = useState(() => new Date())
  const [cancellationOpen, setCancellationOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [resendingEmail, setResendingEmail] = useState(false)
  const [emailFeedback, setEmailFeedback] = useState('')
  const [toast, setToast] = useState('')
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!targetBookingId || state?.booking?.id === targetBookingId) {
      setLoading(false)
      return undefined
    }

    const controller = new AbortController()
    let active = true
    setLoading(true)

    fetchBookingById(targetBookingId, controller.signal)
      .then((data) => {
        if (active) setBooking(data?.booking || null)
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || !active) return
        setBooking(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [targetBookingId, state?.booking])

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar page="parking" />
        <main className="grid min-h-[75vh] place-items-center pt-28 text-sm font-extrabold text-brand">
          Loading booking confirmation…
        </main>
      </div>
    )
  }

  if (!booking) return <MissingConfirmation />

  const status = getBookingStatus(booking, now)
  const cancellable = canCancelBooking(booking, now)
  const handleResendEmail = async () => {
    if (resendingEmail) return
    setResendingEmail(true)
    setEmailFeedback('')
    try {
      const data = await resendBookingEmailById(booking.id)
      if (data?.booking) setBooking(data.booking)
      const receipt = data?.emailReceipt || data?.booking?.emailReceipt
      if (receipt?.status === 'sent') {
        setEmailFeedback(`Email sent to ${receipt.to || booking.customer.email}.`)
      } else if (receipt?.status === 'failed') {
        setEmailFeedback(receipt.error || 'Email delivery failed.')
      } else {
        setEmailFeedback('Email delivery status is unavailable.')
      }
    } catch (error) {
      setEmailFeedback(error?.message || 'Unable to resend booking email.')
    } finally {
      setResendingEmail(false)
    }
  }

  const handleCancelBooking = async () => {
    if (cancelling) return
    setCancelling(true)
    try {
      const data = await cancelBookingById(booking.id)
      setCancellationOpen(false)
      if (data?.booking) {
        setBooking(data.booking)
        setToast('Your booking was cancelled and a cancellation message was sent.')
      }
    } catch (error) {
      setCancellationOpen(false)
      setToast(error?.message || 'Unable to cancel this booking.')
    } finally {
      setCancelling(false)
    }
  }

  const cardMotion = shouldReduceMotion ? {} : {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
  }

  const isCancelled = status === 'cancelled'

  return (
    <div className="min-h-screen overflow-hidden bg-cream">
      <Navbar page="parking" />
      <main className="relative pb-24 pt-32 sm:pt-38">
        <div className="pointer-events-none absolute -left-36 top-28 size-[28rem] rounded-full bg-orange/[.08] blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-[28rem] size-[30rem] rounded-full bg-brand/[.07] blur-3xl" />
        <div className="page-shell relative">
          <motion.section
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            {isCancelled ? (
              <span className="mx-auto grid size-24 place-items-center rounded-full bg-red-50 text-red-700 shadow-xl">
                <CalendarX2 size={38} />
              </span>
            ) : (
              <SuccessCheck reducedMotion={shouldReduceMotion} />
            )}
            <p className={`mt-7 text-sm font-extrabold uppercase tracking-[.18em] ${isCancelled ? 'text-red-700' : 'text-brand'}`}>
              {isCancelled ? 'Booking cancelled' : 'Booking confirmed'}
            </p>
            <h1 className="mt-3 text-balance text-5xl font-extrabold leading-[.98] tracking-[-.06em] text-ink sm:text-6xl lg:text-7xl">
              {isCancelled ? 'Reservation cancelled.' : 'You’re all set!'}
            </h1>
            <p className="mt-5 text-xl font-semibold text-muted">
              {isCancelled
                ? 'Your parking bay has been released.'
                : booking.emailReceipt?.status === 'sent'
                  ? `Your parking spot is reserved and an email confirmation was sent to ${booking.emailReceipt.to}.`
                  : booking.emailReceipt?.status === 'failed'
                    ? 'Your parking spot is reserved, but the email could not be sent. Check the receipt panel below.'
                    : 'Your parking spot is reserved. Configure Gmail SMTP in backend/.env to send your confirmation automatically.'}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <span className={`rounded-full px-4 py-2 text-sm font-extrabold ${isCancelled ? 'bg-red-700 text-white' : 'bg-brand text-white'}`}>
                {isCancelled ? 'Cancelled' : status === 'in-progress' ? 'In Progress' : status === 'completed' ? 'Completed' : 'Confirmed'}
              </span>
              <span className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-extrabold text-ink">Booking ID · {booking.id}</span>
            </div>
          </motion.section>

          <div className="mt-14 grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,.65fr)] lg:items-start">
            <motion.div {...cardMotion} transition={{ duration: 0.7, delay: shouldReduceMotion ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}>
              <ParkingConfirmationDetails booking={booking} />
            </motion.div>
            <motion.div {...cardMotion} transition={{ duration: 0.7, delay: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}>
              <ParkingConfirmationSummary
                booking={booking}
                onResendEmail={handleResendEmail}
                resendingEmail={resendingEmail}
                emailFeedback={emailFeedback}
              />
            </motion.div>
          </div>

          <motion.div {...cardMotion} transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }} className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            <Button to="/my-bookings" className="gap-2 px-7"><ListChecks size={18} />View My Bookings</Button>
            {cancellable && (
              <button
                type="button"
                onClick={() => setCancellationOpen(true)}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-red-200 bg-red-50 px-7 text-sm font-extrabold text-red-700 transition hover:bg-red-100"
              >
                Cancel Booking
              </button>
            )}
            <Button to="/parking" variant="secondary" className="gap-2 border border-black/10 px-7"><CircleParking size={18} />Explore More Parking</Button>
            <Button to="/" variant="ghost" className="gap-2 px-7"><House size={18} />Back to Home</Button>
          </motion.div>
          {status === 'confirmed' && !cancellable && (
            <p className="mt-4 text-center text-xs font-bold text-muted">
              Free cancellation is closed within 2 hours of the scheduled entry time.
            </p>
          )}
        </div>
      </main>
      <Footer page="parking" />

      {cancellationOpen && (
        <BookingCancellationModal
          booking={booking}
          loading={cancelling}
          onClose={() => !cancelling && setCancellationOpen(false)}
          onConfirm={handleCancelBooking}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-4 rounded-2xl bg-brand px-5 py-4 text-sm font-extrabold text-white shadow-2xl">
          <span>{toast}</span>
          <button onClick={() => setToast('')} className="grid size-8 place-items-center rounded-full bg-white/10" aria-label="Dismiss notification"><X size={16} /></button>
        </div>
      )}
    </div>
  )
}

function SuccessCheck({ reducedMotion }) {
  return (
    <motion.div initial={reducedMotion ? false : { scale: 0.65, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.55, delay: 0.08, ease: [0.34, 1.56, 0.64, 1] }} className="mx-auto grid size-24 place-items-center rounded-full bg-brand text-white shadow-2xl shadow-brand/20">
      <svg viewBox="0 0 52 52" className="size-13" aria-hidden="true">
        <motion.path d="M14 27l8 8 17-19" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={reducedMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reducedMotion ? 0 : 0.55, delay: 0.35, ease: 'easeOut' }} />
      </svg>
    </motion.div>
  )
}

function MissingConfirmation() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar page="parking" />
      <main className="page-shell flex min-h-screen items-center justify-center py-32">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl rounded-[2rem] border border-black/[.06] bg-white p-8 text-center shadow-xl shadow-brand/10 sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand/10 text-brand"><CalendarCheck2 size={27} /></span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-[-.045em]">No confirmed booking found.</h1>
          <p className="mt-4 leading-7 text-muted">The booking information may be missing, invalid, or unavailable. Explore parking spaces to start a new reservation.</p>
          <Button to="/parking" className="mt-7">Explore parking spaces</Button>
        </motion.div>
      </main>
    </div>
  )
}
