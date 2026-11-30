import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { getLocalTodayDateString } from '../../utils/parkingBooking'
import { calculateParkingPrice } from '../../utils/parkingPricing'

export default function ParkingBookingPanel({ listing, booking, onChange, onReserve, className = '' }) {
  const today = getLocalTodayDateString()
  const price = calculateParkingPrice(listing.pricePerHour, booking.duration)
  const update = (field, value) => onChange({ ...booking, [field]: value })

  return (
    <div className={`rounded-[2rem] border border-black/[.08] bg-white p-6 shadow-2xl shadow-brand/10 ${className}`}>
      <div className="flex items-end justify-between gap-4">
        <p className="text-2xl font-extrabold tracking-[-.04em]">₹{listing.pricePerHour}<span className="text-sm font-semibold text-muted"> / hour</span></p>
        <p className={`text-sm font-bold ${listing.available ? 'text-brand' : 'text-red-700'}`}>{listing.available ? 'Available' : 'Currently full'}</p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field label="Date"><input type="date" min={today} value={booking.date} onChange={(event) => update('date', event.target.value)} className="booking-input" /></Field>
        <Field label="Entry time"><input type="time" value={booking.entryTime} onChange={(event) => update('entryTime', event.target.value)} className="booking-input" /></Field>
        <SelectField label="Duration" value={booking.duration} onChange={(value) => update('duration', value)} options={[['1', '1 hour'], ['2', '2 hours'], ['4', '4 hours'], ['8', '8 hours'], ['24', 'Full day']]} />
        <SelectField label="Vehicle" value={booking.vehicleType} onChange={(value) => update('vehicleType', value)} options={listing.vehicleTypes.map((type) => [type, type])} />
      </div>

      <div className="mt-6 space-y-3 border-t border-black/[.07] pt-6 text-sm">
        <PriceRow label={`₹${listing.pricePerHour} × ${price.hours} ${price.hours === 1 ? 'hour' : 'hours'}`} value={`₹${price.parkingFee}`} />
        <PriceRow label="Service fee" value={`₹${price.serviceFee}`} />
        <div className="flex items-center justify-between border-t border-black/[.07] pt-4 text-base font-extrabold"><span>Total</span><motion.span key={price.total} initial={{ opacity: 0.45, y: 3 }} animate={{ opacity: 1, y: 0 }}>₹{price.total}</motion.span></div>
      </div>
      <button
        type="button"
        disabled={!listing.available}
        onClick={() => onReserve(price)}
        className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-brand px-6 text-base font-extrabold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:bg-ink/25 disabled:text-ink/60 disabled:hover:translate-y-0"
      >
        {listing.available ? 'Reserve parking' : 'Currently full'}
      </button>
      <p className="mt-3 text-center text-xs font-semibold text-muted">
        {listing.available ? 'Pay at the parking facility on arrival.' : 'Try another nearby SpotNow space.'}
      </p>
    </div>
  )
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-2 block text-xs font-extrabold uppercase tracking-[.12em] text-muted">{label}</span>{children}</label>
}

function SelectField({ label, value, onChange, options }) {
  return <Field label={label}><span className="relative block"><select value={value} onChange={(event) => onChange(event.target.value)} className="booking-input appearance-none pr-10">{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" /></span></Field>
}

function PriceRow({ label, value }) {
  return <div className="flex items-center justify-between text-muted"><span>{label}</span><span className="font-bold text-ink">{value}</span></div>
}
