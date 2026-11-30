import { motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, CarFront, Clock3, MapPin, Timer } from 'lucide-react'
import { calculateExitTime } from '../../utils/parkingBooking'

const statusLabels = { confirmed: 'Confirmed', 'in-progress': 'In Progress', completed: 'Completed', cancelled: 'Cancelled' }
const statusClasses = {
  confirmed: 'bg-brand/10 text-brand',
  'in-progress': 'bg-orange/20 text-[#8a4a16]',
  completed: 'bg-ink/8 text-ink/65',
  cancelled: 'bg-red-50 text-red-700',
}

export default function MyBookingCard({ booking, status, canCancel = false, index, onView, onCancel }) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <motion.article
      layout
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group overflow-hidden rounded-[2rem] border border-black/[.06] bg-white shadow-sm shadow-black/5 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10"
    >
      <div className="grid md:grid-cols-[220px_1fr]">
        <div className="relative min-h-[220px] overflow-hidden md:min-h-full">
          <img src={booking.listing.image} alt={booking.listing.name} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.035]" />
          <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm backdrop-blur ${statusClasses[status]}`}>{statusLabels[status]}</span>
        </div>
        <div className="p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.13em] text-brand">Booking · {booking.id}</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-.04em]">{booking.listing.name}</h2>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted"><MapPin size={15} className="mt-0.5 shrink-0 text-brand" />{booking.listing.location}</p>
            </div>
            <p className="text-xl font-extrabold tracking-[-.03em]">₹{booking.price.total}<span className="text-xs font-semibold text-muted"> total</span></p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-black/[.06] py-5 text-sm sm:grid-cols-4">
            <CardDetail icon={CalendarDays} label="Entry date" value={formatDate(booking.parking.date)} />
            <CardDetail icon={Clock3} label="Time" value={`${formatTime(booking.parking.entryTime)} – ${calculateExitTime(booking.parking.entryTime, booking.parking.duration)}`} />
            <CardDetail icon={Timer} label="Duration" value={`${booking.parking.duration} hr`} />
            <CardDetail icon={CarFront} label={booking.parking.vehicleType} value={booking.parking.registration} />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            {status === 'confirmed' && !canCancel && (
              <p className="text-xs font-bold text-muted sm:mr-auto">
                Cancellation closed (within 2 hrs of entry)
              </p>
            )}
            <button onClick={() => onView(booking)} className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/10 bg-white px-5 text-sm font-extrabold transition hover:bg-cream">View Details</button>
            {status === 'confirmed' && canCancel && (
              <button onClick={() => onCancel(booking)} className="inline-flex min-h-11 items-center justify-center rounded-full border border-red-200 bg-red-50 px-5 text-sm font-extrabold text-red-700 transition hover:bg-red-100">Cancel Booking</button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

function CardDetail({ icon: Icon, label, value }) {
  return <div className="min-w-0"><p className="flex items-center gap-1.5 text-xs font-bold text-muted"><Icon size={14} className="text-brand" />{label}</p><p className="mt-1 truncate font-extrabold text-ink">{value}</p></div>
}

function formatDate(date) {
  const parsed = new Date(`${date}T00:00:00`)
  return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}
