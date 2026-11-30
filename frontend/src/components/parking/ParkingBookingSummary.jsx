import { motion } from 'framer-motion'
import { LoaderCircle, MapPin, ShieldCheck } from 'lucide-react'

export default function ParkingBookingSummary({ listing, form, price, loading, disabled = false, storageError, onConfirm }) {
  return (
    <aside className="rounded-[2rem] border border-black/[.08] bg-white p-6 shadow-2xl shadow-brand/10 lg:sticky lg:top-28">
      <div className="flex gap-4 border-b border-black/[.07] pb-6">
        <img src={listing.image} alt={listing.name} className="size-24 shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-[.13em] text-brand">Parking reservation</p>
          <h2 className="mt-2 font-extrabold leading-5">{listing.name}</h2>
          <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-muted"><MapPin size={14} className="mt-0.5 shrink-0 text-brand" />{listing.location}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-cream p-4 text-sm">
        <SummaryDetail label="Entry" value={form.date || 'Select date'} />
        <SummaryDetail label="Time" value={form.entryTime || 'Select time'} />
        <SummaryDetail label="Duration" value={`${price.hours} ${price.hours === 1 ? 'hour' : 'hours'}`} />
        <SummaryDetail label="Vehicle" value={form.vehicleType} />
      </div>

      <div className="mt-6 space-y-3 text-sm">
        <PriceRow label={`₹${listing.pricePerHour} × ${price.hours} ${price.hours === 1 ? 'hour' : 'hours'}`} value={`₹${price.parkingFee}`} />
        <PriceRow label="Platform fee" value={`₹${price.platformFee}`} />
        <div className="flex items-center justify-between border-t border-black/[.08] pt-4 text-lg font-extrabold"><span>Total amount</span><motion.span key={price.total} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }}>₹{price.total}</motion.span></div>
      </div>

      {storageError && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{storageError}</p>}
      <button type="button" disabled={loading || disabled} onClick={onConfirm} aria-busy={loading} className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-base font-extrabold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0">
        {loading && <LoaderCircle size={19} className="animate-spin" />}{loading ? 'Confirming…' : 'Confirm Booking'}
      </button>
      <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs font-semibold text-muted"><ShieldCheck size={14} />Instant confirmation · Pay at parking entry</p>
    </aside>
  )
}

function SummaryDetail({ label, value }) {
  return <div><p className="text-xs font-bold text-muted">{label}</p><p className="mt-1 truncate font-extrabold text-ink">{value}</p></div>
}

function PriceRow({ label, value }) {
  return <div className="flex items-center justify-between text-muted"><span>{label}</span><span className="font-bold text-ink">{value}</span></div>
}
