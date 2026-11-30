import { motion } from 'framer-motion'
import { CalendarDays, CarFront, Clock3, Mail, MapPin, Phone, RefreshCw, Timer, UserRound, X } from 'lucide-react'
import useAccessibleModal from '../../hooks/useAccessibleModal'
import { calculateExitTime } from '../../utils/parkingBooking'

export default function BookingDetailsModal({
  booking,
  status,
  canCancel = false,
  onClose,
  onCancel,
  onResendEmail,
  resendingEmail = false,
}) {
  const modalRef = useAccessibleModal(onClose)
  const platformFee = booking.price.platformFee ?? booking.price.serviceFee ?? 0
  const emailReceipt = booking.emailReceipt

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex justify-end bg-ink/55 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <motion.section ref={modalRef} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} role="dialog" aria-modal="true" aria-labelledby="booking-details-title" className="h-full w-full max-w-2xl overflow-y-auto bg-cream p-5 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between">
          <div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-brand">Booking details</p><h2 id="booking-details-title" className="mt-2 text-3xl font-extrabold tracking-[-.045em]">{booking.listing.name}</h2></div>
          <button onClick={onClose} className="grid size-11 place-items-center rounded-full bg-white text-ink shadow-sm transition hover:bg-brand hover:text-white" aria-label="Close booking details"><X size={19} /></button>
        </div>

        <img src={booking.listing.image} alt={booking.listing.name} className="mt-7 aspect-[16/8] w-full rounded-[1.75rem] object-cover" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm text-muted"><MapPin size={16} className="text-brand" />{booking.listing.location}</p>
          <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold capitalize ${status === 'cancelled' ? 'bg-red-700 text-white' : 'bg-brand text-white'}`}>{status.replace('-', ' ')}</span>
        </div>
        <p className="mt-3 text-sm font-extrabold">Booking ID · {booking.id}</p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Detail icon={CalendarDays} label="Entry date" value={formatDate(booking.parking.date)} />
          <Detail icon={Clock3} label="Entry and exit" value={`${formatTime(booking.parking.entryTime)} – ${calculateExitTime(booking.parking.entryTime, booking.parking.duration)}`} />
          <Detail icon={Timer} label="Duration" value={`${booking.parking.duration} ${booking.parking.duration === 1 ? 'hour' : 'hours'}`} />
          <Detail icon={CarFront} label="Vehicle" value={`${booking.parking.vehicleType} · ${booking.parking.registration}`} />
          <Detail icon={UserRound} label="Customer" value={booking.customer.name} />
          <Detail icon={Phone} label="Phone" value={booking.customer.phone} />
          {booking.customer.email && <Detail icon={Mail} label="Email" value={booking.customer.email} />}
        </div>

        <div className="mt-8 rounded-[1.75rem] bg-white p-6">
          <h3 className="text-xl font-extrabold tracking-[-.03em]">Price summary</h3>
          <div className="mt-5 space-y-3 text-sm">
            <Row label="Hourly price" value={`₹${booking.listing.pricePerHour} / hour`} />
            <Row label="Parking subtotal" value={`₹${booking.price.parkingFee}`} />
            <Row label="Platform fee" value={`₹${platformFee}`} />
            <div className="flex justify-between border-t border-black/[.07] pt-4 text-lg font-extrabold"><span>Total</span><span>₹{booking.price.total}</span></div>
          </div>
        </div>

        <div className="mt-6 rounded-[1.75rem] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Mail size={18} className="text-brand" />
              <div>
                <h3 className="text-lg font-extrabold tracking-[-.03em]">Email Booking Confirmation</h3>
                <p className="text-xs font-semibold text-muted">
                  {emailReceipt?.status === 'sent'
                    ? `Sent to ${emailReceipt.to || booking.customer.email}`
                    : emailReceipt?.status === 'failed'
                      ? `Email delivery failed (${emailReceipt.error || 'SMTP error'})`
                      : 'Not sent yet. Configure Gmail SMTP in backend/.env for automatic delivery.'}
                </p>
              </div>
            </div>
            {onResendEmail && (
              <button
                type="button"
                disabled={resendingEmail}
                onClick={() => onResendEmail(booking)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-cream px-4 text-xs font-extrabold text-ink transition hover:bg-brand hover:text-white disabled:opacity-50"
              >
                <RefreshCw size={13} className={resendingEmail ? 'animate-spin' : ''} />
                {resendingEmail ? 'Sending…' : 'Resend Email'}
              </button>
            )}
          </div>
          {emailReceipt?.message && (
            <pre className="mt-4 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-cream p-4 font-mono text-xs leading-relaxed text-ink/85">
              {emailReceipt.message}
            </pre>
          )}
        </div>

        {status === 'confirmed' && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] bg-white p-6">
            {canCancel ? (
              <>
                <p className="text-sm font-semibold text-muted">Need to change plans? Free cancellation closes 2 hours before entry.</p>
                <button
                  type="button"
                  onClick={() => onCancel && onCancel(booking)}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-red-200 bg-red-50 px-5 text-sm font-extrabold text-red-700 transition hover:bg-red-100"
                >
                  Cancel Booking
                </button>
              </>
            ) : (
              <p className="text-sm font-bold text-muted">
                Cancellation is closed because this slot starts within 2 hours.
              </p>
            )}
          </div>
        )}
      </motion.section>
    </motion.div>
  )
}

function Detail({ icon: Icon, label, value }) { return <div className="flex gap-3 rounded-2xl bg-white p-4"><Icon size={18} className="mt-0.5 shrink-0 text-brand" /><div><p className="text-xs font-bold text-muted">{label}</p><p className="mt-1 font-extrabold">{value}</p></div></div> }
function Row({ label, value }) { return <div className="flex justify-between gap-4 text-muted"><span>{label}</span><span className="font-bold text-ink">{value}</span></div> }
function formatDate(date) { return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }
function formatTime(time) { const [hours, minutes] = time.split(':').map(Number); return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }
