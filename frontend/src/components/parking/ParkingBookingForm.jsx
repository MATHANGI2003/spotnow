import { ChevronDown, Clock3, MapPin } from 'lucide-react'
import { getLocalTodayDateString } from '../../utils/parkingBooking'

export default function ParkingBookingForm({ listing, form, errors, onChange }) {
  const today = getLocalTodayDateString()
  const update = (field, value) => onChange(field, value)
  const registrationPlaceholder = listing.city === 'Chennai' ? 'TN 09 AB 1234' : 'KA 01 AB 1234'

  return (
    <div className="rounded-[2rem] border border-black/[.06] bg-white p-6 shadow-sm shadow-black/5 sm:p-8">
      <div className="rounded-[1.5rem] bg-cream p-5">
        <p className="text-xs font-extrabold uppercase tracking-[.14em] text-brand">Your parking space</p>
        <h2 className="mt-2 text-xl font-extrabold tracking-[-.035em]">{listing.name}</h2>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted"><MapPin size={15} className="text-brand" />{listing.location}</p>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-extrabold tracking-[-.04em]">Parking details</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <FormField label="Entry date" error={errors.date} id="date-error">
            <input type="date" min={today} value={form.date} onChange={(event) => update('date', event.target.value)} className={inputClass(errors.date)} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'date-error' : undefined} />
          </FormField>
          <FormField label="Entry time" error={errors.entryTime} id="time-error">
            <span className="relative block"><input type="time" value={form.entryTime} onChange={(event) => update('entryTime', event.target.value)} className={inputClass(errors.entryTime)} aria-describedby={errors.entryTime ? 'time-error' : undefined} /><Clock3 size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" /></span>
          </FormField>
          <SelectField label="Duration" value={form.duration} onChange={(value) => update('duration', value)} error={errors.duration} id="duration-error" options={[['1', '1 hour'], ['2', '2 hours'], ['4', '4 hours'], ['8', '8 hours'], ['24', 'Full day (24 hours)']]} />
          <SelectField label="Vehicle type" value={form.vehicleType} onChange={(value) => update('vehicleType', value)} error={errors.vehicleType} id="vehicle-error" options={listing.vehicleTypes.map((type) => [type, type])} />
          <FormField label="Vehicle registration number" error={errors.registration} id="registration-error" className="sm:col-span-2">
            <input value={form.registration} onChange={(event) => update('registration', event.target.value.toUpperCase())} placeholder={registrationPlaceholder} autoComplete="off" className={inputClass(errors.registration)} aria-describedby={errors.registration ? 'registration-error' : undefined} />
          </FormField>
        </div>
      </div>

      <div className="mt-10 border-t border-black/[.07] pt-8">
        <h2 className="text-2xl font-extrabold tracking-[-.04em]">Contact details</h2>
        <p className="mt-2 text-sm leading-6 text-muted">We’ll email your booking confirmation and entry details to this address.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <FormField label="Customer name" error={errors.customerName} id="name-error">
            <input value={form.customerName} onChange={(event) => update('customerName', event.target.value)} placeholder="Full name" autoComplete="name" className={inputClass(errors.customerName)} aria-describedby={errors.customerName ? 'name-error' : undefined} />
          </FormField>
          <FormField label="Phone number" error={errors.phone} id="phone-error">
            <input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="98765 43210" autoComplete="tel" className={inputClass(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : undefined} />
          </FormField>
          <FormField label="Email address (required for backup)" error={errors.email} id="email-error" className="sm:col-span-2">
            <input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@example.com" autoComplete="email" className={inputClass(errors.email)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
          </FormField>
        </div>
      </div>
    </div>
  )
}

function FormField({ label, error, id, className = '', children }) {
  return <label className={`block ${className}`}><span className="mb-2 block text-sm font-extrabold text-ink">{label}</span>{children}{error && <span id={id} className="mt-2 block text-sm font-semibold text-red-700">{error}</span>}</label>
}

function SelectField({ label, value, onChange, options, error, id }) {
  return <FormField label={label} error={error} id={id}><span className="relative block"><select value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass(error)} appearance-none pr-10`} aria-describedby={error ? id : undefined}>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select><ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" /></span></FormField>
}

function inputClass(error) {
  return `min-h-13 w-full rounded-xl border bg-cream px-4 text-sm font-bold text-ink outline-none transition focus:bg-white ${error ? 'border-red-500 focus:border-red-600' : 'border-black/10 focus:border-brand'}`
}
