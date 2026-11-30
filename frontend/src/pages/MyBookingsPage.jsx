import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CalendarCheck2, CalendarClock, CalendarX2, CheckCircle2, ChevronDown, CircleParking, RefreshCw, Search, X } from 'lucide-react'
import BookingCancellationModal from '../components/parking/BookingCancellationModal'
import BookingDetailsModal from '../components/parking/BookingDetailsModal'
import MyBookingCard from '../components/parking/MyBookingCard'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import Button from '../components/ui/Button'
import { cancelBookingById, fetchBookings, resendBookingEmailById } from '../utils/parkingApi'
import { canCancelBooking, getBookingStatus } from '../utils/parkingBooking'

const tabs = [
  { id: 'all', label: 'All Bookings' },
  { id: 'confirmed', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [cancellationBooking, setCancellationBooking] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [resendingEmail, setResendingEmail] = useState(false)
  const [toast, setToast] = useState('')
  const shouldReduceMotion = useReducedMotion()

  const loadBookings = useCallback(async (signal) => {
    setLoading(true)
    setErrorMessage('')
    try {
      const data = await fetchBookings({}, signal)
      setBookings(Array.isArray(data?.bookings) ? data.bookings : [])
    } catch (error) {
      if (error?.name === 'AbortError') return
      setErrorMessage(error?.message || 'Unable to load bookings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadBookings(controller.signal)
    return () => controller.abort()
  }, [loadBookings])

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const bookingsWithStatus = useMemo(
    () => bookings.map((booking) => ({
      booking,
      status: getBookingStatus(booking, now),
      canCancel: canCancelBooking(booking, now),
    })),
    [bookings, now],
  )

  const counts = useMemo(() => ({
    total: bookings.length,
    confirmed: bookingsWithStatus.filter((item) => item.status === 'confirmed').length,
    completed: bookingsWithStatus.filter((item) => item.status === 'completed').length,
    cancelled: bookingsWithStatus.filter((item) => item.status === 'cancelled').length,
  }), [bookings, bookingsWithStatus])

  const visibleBookings = useMemo(() => {
    const term = search.trim().toLowerCase()
    return bookingsWithStatus
      .filter(({ booking, status }) => {
        const matchesTab = activeTab === 'all' || status === activeTab
        const matchesSearch = !term || [booking.listing.name, booking.listing.location, booking.listing.city, booking.id, booking.parking?.registration]
          .some((value) => String(value || '').toLowerCase().includes(term))
        return matchesTab && matchesSearch
      })
      .sort((a, b) => {
        const first = new Date(a.booking.createdAt || 0).getTime()
        const second = new Date(b.booking.createdAt || 0).getTime()
        return sort === 'newest' ? second - first : first - second
      })
  }, [bookingsWithStatus, activeTab, search, sort])

  const handleCancel = async (booking) => {
    if (cancelling) return
    setCancelling(true)
    try {
      const data = await cancelBookingById(booking.id)
      const updated = data?.booking
      setCancellationBooking(null)
      if (updated) {
        setBookings((current) => current.map((item) => item.id === updated.id ? updated : item))
        if (selectedBooking?.id === updated.id) setSelectedBooking(updated)
        setToast(`${booking.listing.name} was cancelled.`)
      }
    } catch (error) {
      setCancellationBooking(null)
      setToast(error?.message || 'Unable to cancel this booking.')
    } finally {
      setCancelling(false)
    }
  }

  const handleResendEmail = async (booking) => {
    if (resendingEmail) return
    setResendingEmail(true)
    try {
      const data = await resendBookingEmailById(booking.id)
      const updated = data?.booking
      if (updated) {
        setBookings((current) => current.map((item) => item.id === updated.id ? updated : item))
        if (selectedBooking?.id === updated.id) setSelectedBooking(updated)
        if (updated.emailReceipt?.status === 'sent') {
          setToast(`Email sent to ${updated.emailReceipt.to || updated.customer.email}.`)
        } else if (updated.emailReceipt?.status === 'failed') {
          setToast(`Email delivery failed: ${updated.emailReceipt.error || 'Check SMTP configuration.'}`)
        } else {
          setToast('Email delivery status is unavailable.')
        }
      }
    } catch (error) {
      setToast(error?.message || 'Unable to resend booking email.')
    } finally {
      setResendingEmail(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar page="bookings" />
      <main className="pb-24 pt-34 sm:pt-40">
        <div className="page-shell">
          <motion.header initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">Your SpotNow account</p>
              <h1 className="mt-3 text-balance text-5xl font-extrabold leading-[.98] tracking-[-.06em] sm:text-6xl lg:text-7xl">My Bookings</h1>
              <p className="mt-5 text-lg leading-8 text-muted sm:text-xl">Your spaces, your plans. All in one place.</p>
            </div>
            <Button to="/parking" className="w-fit gap-2 px-7"><CircleParking size={19} />Explore Parking</Button>
          </motion.header>

          {loading ? (
            <section className="mt-14 rounded-[2.5rem] border border-black/[.06] bg-white px-6 py-20 text-center shadow-sm">
              <p className="text-sm font-extrabold text-brand">Loading your SpotNow bookings…</p>
            </section>
          ) : errorMessage ? (
            <section className="mt-14 rounded-[2.5rem] border border-red-200 bg-white px-6 py-16 text-center shadow-sm">
              <h2 className="text-2xl font-extrabold tracking-[-.04em] text-ink">Couldn’t reach SpotNow server</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">{errorMessage}</p>
              <button onClick={() => loadBookings()} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-extrabold text-white transition hover:bg-brand-dark">
                <RefreshCw size={16} />Try again
              </button>
            </section>
          ) : bookings.length ? (
            <>
              <motion.section initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.1 }} className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard label="Total bookings" value={counts.total} icon={CalendarCheck2} tone="brand" />
                <StatCard label="Upcoming" value={counts.confirmed} icon={CalendarClock} tone="orange" />
                <StatCard label="Completed" value={counts.completed} icon={CheckCircle2} tone="ink" />
                <StatCard label="Cancelled" value={counts.cancelled} icon={CalendarX2} tone="red" />
              </motion.section>

              <section className="mt-12">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-black/[.06] bg-white p-1.5 shadow-sm">
                    {tabs.map((tab) => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`relative min-h-10 shrink-0 rounded-full px-4 text-sm font-extrabold transition ${activeTab === tab.id ? 'text-white' : 'text-muted hover:text-ink'}`}>
                        {activeTab === tab.id && <motion.span layoutId="booking-tab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <label className="flex min-h-12 min-w-0 items-center gap-2 rounded-full border border-black/10 bg-white px-4 sm:min-w-72">
                      <Search size={17} className="shrink-0 text-brand" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search parking, city, or ID" className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" aria-label="Search bookings" />
                    </label>
                    <label className="relative block">
                      <select value={sort} onChange={(event) => setSort(event.target.value)} className="min-h-12 w-full appearance-none rounded-full border border-black/10 bg-white px-5 pr-11 text-sm font-extrabold outline-none sm:w-auto" aria-label="Sort bookings"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
                      <ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
                    </label>
                  </div>
                </div>

                <div className="mt-8">
                  <AnimatePresence mode="popLayout">
                    {visibleBookings.length ? (
                      <motion.div layout className="space-y-5">
                        {visibleBookings.map(({ booking, status, canCancel }, index) => (
                          <MyBookingCard
                            key={booking.id}
                            booking={booking}
                            status={status}
                            canCancel={canCancel}
                            index={index}
                            onView={setSelectedBooking}
                            onCancel={setCancellationBooking}
                          />
                        ))}
                      </motion.div>
                    ) : (
                      <FilteredEmptyState key="filtered-empty" onReset={() => { setActiveTab('all'); setSearch('') }} />
                    )}
                  </AnimatePresence>
                </div>
              </section>
            </>
          ) : <BookingsEmptyState />}
        </div>
      </main>
      <Footer page="parking" />

      <AnimatePresence>
        {selectedBooking && (
          <BookingDetailsModal
            booking={selectedBooking}
            status={getBookingStatus(selectedBooking, now)}
            canCancel={canCancelBooking(selectedBooking, now)}
            onClose={() => setSelectedBooking(null)}
            onCancel={(target) => {
              setSelectedBooking(null)
              setCancellationBooking(target)
            }}
            onResendEmail={handleResendEmail}
            resendingEmail={resendingEmail}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{cancellationBooking && <BookingCancellationModal booking={cancellationBooking} loading={cancelling} onClose={() => !cancelling && setCancellationBooking(null)} onConfirm={handleCancel} />}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="fixed bottom-5 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-4 rounded-2xl bg-brand px-5 py-4 text-sm font-extrabold text-white shadow-2xl"><span>{toast}</span><button onClick={() => setToast('')} className="grid size-8 place-items-center rounded-full bg-white/10" aria-label="Dismiss notification"><X size={16} /></button></motion.div>}</AnimatePresence>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, tone }) {
  const tones = { brand: 'bg-brand text-white', orange: 'bg-orange text-ink', ink: 'bg-ink text-white', red: 'bg-[#8f3d36] text-white' }
  return <article className={`rounded-[1.5rem] p-5 shadow-sm sm:p-6 ${tones[tone]}`}><div className="flex items-start justify-between gap-3"><p className="text-sm font-bold opacity-70">{label}</p><Icon size={20} className="opacity-75" /></div><p className="mt-6 text-4xl font-extrabold tracking-[-.06em]">{value}</p></article>
}

function BookingsEmptyState() {
  return <section className="mt-14 rounded-[2.5rem] border border-black/[.06] bg-white px-6 py-20 text-center shadow-sm"><span className="mx-auto grid size-20 place-items-center rounded-full bg-brand/10 text-brand"><CircleParking size={34} /></span><h2 className="mt-7 text-3xl font-extrabold tracking-[-.045em]">Your next spot awaits.</h2><p className="mx-auto mt-4 max-w-md leading-7 text-muted">Discover and reserve parking spaces across Bengaluru and Chennai.</p><Button to="/parking" className="mt-8">Explore Parking</Button></section>
}

function FilteredEmptyState({ onReset }) {
  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-[2rem] border border-dashed border-brand/25 bg-white px-6 py-14 text-center"><Search size={28} className="mx-auto text-brand" /><h2 className="mt-5 text-2xl font-extrabold tracking-[-.04em]">No bookings match this view.</h2><p className="mt-3 text-muted">Try another status or clear your search.</p><button onClick={onReset} className="mt-6 min-h-11 rounded-full bg-brand px-5 text-sm font-extrabold text-white">Show all bookings</button></motion.section>
}
