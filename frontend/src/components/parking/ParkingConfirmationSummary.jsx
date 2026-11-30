import { BadgeIndianRupee, Mail, RefreshCw, ShieldCheck } from 'lucide-react'

export default function ParkingConfirmationSummary({
  booking,
  onResendEmail,
  resendingEmail = false,
  emailFeedback = '',
}) {
  const platformFee = booking.price.platformFee ?? booking.price.serviceFee ?? 0
  const emailReceipt = booking.emailReceipt

  return (
    <aside className="rounded-[2rem] border border-black/[.07] bg-brand p-6 text-white shadow-2xl shadow-brand/15 sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl bg-orange text-ink"><BadgeIndianRupee size={22} /></span>
      <p className="mt-6 text-xs font-extrabold uppercase tracking-[.14em] text-white/55">Booking summary</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-[-.04em]">Payment breakdown</h2>
      <div className="mt-7 space-y-4 border-y border-white/15 py-6 text-sm">
        <SummaryRow label="Hourly rate" value={`₹${booking.listing.pricePerHour} / hour`} />
        <SummaryRow label="Duration" value={`${booking.parking.duration} ${booking.parking.duration === 1 ? 'hour' : 'hours'}`} />
        <SummaryRow label="Parking subtotal" value={`₹${booking.price.parkingFee}`} />
        <SummaryRow label="Platform fee" value={`₹${platformFee}`} />
      </div>
      <div className="mt-6 flex items-center justify-between text-xl font-extrabold"><span>Total</span><span>₹{booking.price.total}</span></div>

      <div className="mt-7 rounded-2xl bg-white/10 p-4 text-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Mail size={18} className="mt-0.5 shrink-0 text-orange" />
            <div>
              <p className="font-extrabold text-white">Email Booking Confirmation</p>
              <p className="mt-0.5 text-xs text-white/75">
                {emailReceipt?.status === 'sent'
                  ? `Sent to ${emailReceipt.to || booking.customer.email}`
                  : emailReceipt?.status === 'failed'
                    ? `Email delivery failed (${emailReceipt.error || 'SMTP error'})`
                    : `Not sent yet. Configure Gmail SMTP in backend/.env to send automatically.`}
              </p>
            </div>
          </div>
          {onResendEmail && (
            <button
              type="button"
              disabled={resendingEmail}
              onClick={onResendEmail}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-white/25 disabled:opacity-50"
            >
              <RefreshCw size={12} className={resendingEmail ? 'animate-spin' : ''} />
              {resendingEmail ? 'Sending…' : 'Resend Email'}
            </button>
          )}
        </div>
        {emailReceipt?.message && (
          <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl bg-black/20 p-3 font-mono text-[11px] leading-relaxed text-white/85">
            {emailReceipt.message}
          </pre>
        )}
        {emailFeedback && <p className="mt-2 text-xs font-bold text-orange">{emailFeedback}</p>}
      </div>

      <div className="mt-4 flex gap-3 rounded-2xl bg-white/10 p-4 text-sm leading-6 text-white/70"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-orange" /><p>Your booking is saved in SpotNow. Show your booking ID at the entry gate and pay on arrival.</p></div>
    </aside>
  )
}

function SummaryRow({ label, value }) {
  return <div className="flex items-center justify-between gap-4 text-white/65"><span>{label}</span><span className="text-right font-extrabold text-white">{value}</span></div>
}
