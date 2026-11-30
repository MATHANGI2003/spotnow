import { CalendarDays, CarFront, Clock3, Mail, MapPin, Phone, Timer, UserRound } from 'lucide-react'
import { calculateExitDateTime } from '../../utils/parkingBooking'

export default function ParkingConfirmationDetails({ booking }) {
  const exit = calculateExitDateTime(booking.parking.date, booking.parking.entryTime, booking.parking.duration)
  const details = [
    { label: 'Entry date', value: formatDate(booking.parking.date), icon: CalendarDays },
    { label: 'Entry time', value: formatTime(booking.parking.entryTime), icon: Clock3 },
    { label: 'Exit date', value: exit ? formatDate(exit.date) : 'Not available', icon: CalendarDays },
    { label: 'Exit time', value: exit ? formatTime(exit.time) : 'Not available', icon: Clock3 },
    { label: 'Duration', value: `${booking.parking.duration} ${booking.parking.duration === 1 ? 'hour' : 'hours'}`, icon: Timer },
    { label: 'Vehicle', value: booking.parking.vehicleType, icon: CarFront },
    { label: 'Registration', value: booking.parking.registration, icon: CarFront },
  ]

  return (
    <section className="overflow-hidden rounded-[2rem] border border-black/[.06] bg-white shadow-sm shadow-black/5">
      <div className="flex flex-col gap-5 border-b border-black/[.07] p-6 sm:flex-row sm:items-center sm:p-8">
        <img src={booking.listing.image} alt={booking.listing.name} className="aspect-[16/9] w-full rounded-[1.5rem] object-cover sm:aspect-square sm:size-36" />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.14em] text-brand">Reserved parking</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-.04em]">{booking.listing.name}</h2>
          <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"><MapPin size={16} className="mt-1 shrink-0 text-brand" />{booking.listing.location}</p>
        </div>
      </div>
      <div className="grid gap-px bg-black/[.06] sm:grid-cols-2">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 bg-white p-5 sm:p-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon size={19} /></span>
            <div><p className="text-xs font-bold text-muted">{label}</p><p className="mt-1 font-extrabold text-ink">{value}</p></div>
          </div>
        ))}
      </div>
      <div className="border-t border-black/[.07] p-6 sm:p-8">
        <h3 className="text-lg font-extrabold tracking-[-.03em]">Customer details</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <CustomerDetail icon={UserRound} label="Customer name" value={booking.customer.name} />
          <CustomerDetail icon={Phone} label="Phone number" value={booking.customer.phone} />
          {booking.customer.email && <CustomerDetail icon={Mail} label="Email address" value={booking.customer.email} />}
        </div>
      </div>
    </section>
  )
}

function CustomerDetail({ icon: Icon, label, value }) {
  return <div className="flex items-center gap-3 rounded-2xl bg-cream p-4"><Icon size={19} className="text-brand" /><div><p className="text-xs font-bold text-muted">{label}</p><p className="mt-1 font-extrabold">{value}</p></div></div>
}

function formatDate(date) {
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}
