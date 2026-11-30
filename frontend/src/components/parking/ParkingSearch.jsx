import { useState } from 'react'
import { CalendarDays, Clock3, MapPin, Search, Timer } from 'lucide-react'
import { getLocalTodayDateString } from '../../utils/parkingBooking'

export default function ParkingSearch({ onSearch }) {
  const today = getLocalTodayDateString()
  const [form, setForm] = useState({ location: '', date: today, entryTime: '09:00', duration: '2' })

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(form)
  }

  const fields = [
    { key: 'location', label: 'Location', icon: MapPin, content: <input value={form.location} onChange={(event) => updateField('location', event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-muted/80" placeholder="Area, city (Bengaluru, Chennai) or landmark" aria-label="Parking location" /> },
    { key: 'date', label: 'Parking date', icon: CalendarDays, content: <input type="date" min={today} value={form.date} onChange={(event) => updateField('date', event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" aria-label="Parking date" /> },
    { key: 'entryTime', label: 'Entry time', icon: Clock3, content: <input type="time" value={form.entryTime} onChange={(event) => updateField('entryTime', event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" aria-label="Entry time" /> },
    { key: 'duration', label: 'Duration', icon: Timer, content: (
      <select value={form.duration} onChange={(event) => updateField('duration', event.target.value)} className="w-full appearance-none bg-transparent text-sm font-bold outline-none" aria-label="Parking duration">
        <option value="1">1 hour</option><option value="2">2 hours</option><option value="4">4 hours</option><option value="8">8 hours</option><option value="24">Full day</option>
      </select>
    ) },
  ]

  return (
    <form onSubmit={handleSubmit} className="grid gap-2 rounded-[2rem] border border-black/[.06] bg-white p-2.5 shadow-2xl shadow-brand/10 lg:grid-cols-[1.25fr_1fr_.85fr_.8fr_auto] lg:rounded-full">
      {fields.map(({ key, label, icon: Icon, content }, index) => (
        <label key={key} className={`flex min-h-16 items-center gap-3 rounded-full px-5 transition hover:bg-cream ${index ? 'border-t border-black/[.06] lg:border-l lg:border-t-0' : ''}`}>
          <Icon size={20} className="shrink-0 text-brand" />
          <span className="min-w-0 flex-1">
            <span className="mb-0.5 block text-[.7rem] font-extrabold uppercase tracking-[.13em] text-muted">{label}</span>
            {content}
          </span>
        </label>
      ))}
      <button type="submit" className="inline-flex min-h-16 items-center justify-center gap-2 rounded-full bg-brand px-7 text-sm font-extrabold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        <Search size={19} /> Search
      </button>
    </form>
  )
}
