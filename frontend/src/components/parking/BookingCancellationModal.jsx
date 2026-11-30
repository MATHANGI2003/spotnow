import { motion } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'
import useAccessibleModal from '../../hooks/useAccessibleModal'

export default function BookingCancellationModal({ booking, onClose, onConfirm, loading = false }) {
  const modalRef = useAccessibleModal(onClose)
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && !loading && onClose()}>
      <motion.section ref={modalRef} initial={{ opacity: 0, y: 22, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} role="alertdialog" aria-modal="true" aria-labelledby="cancel-title" className="w-full max-w-lg rounded-[2rem] bg-white p-7 shadow-2xl sm:p-9">
        <span className="grid size-14 place-items-center rounded-2xl bg-red-50 text-red-700"><AlertTriangle size={24} /></span>
        <h2 id="cancel-title" className="mt-6 text-3xl font-extrabold tracking-[-.045em]">Cancel this booking?</h2>
        <p className="mt-4 leading-7 text-muted">You’re cancelling <span className="font-extrabold text-ink">{booking.listing.name}</span>, booking <span className="font-extrabold text-ink">{booking.id}</span>. Your reserved bay will be released immediately.</p>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" disabled={loading} onClick={onClose} className="min-h-12 rounded-full border border-black/10 px-6 text-sm font-extrabold transition hover:bg-cream disabled:opacity-50">Keep Booking</button>
          <button type="button" disabled={loading} onClick={() => onConfirm(booking)} className="min-h-12 rounded-full bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800 disabled:opacity-60">{loading ? 'Cancelling…' : 'Yes, Cancel Booking'}</button>
        </div>
      </motion.section>
    </motion.div>
  )
}
