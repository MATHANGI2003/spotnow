import { CarFront, ChevronDown, MapPin, RotateCcw, ShieldCheck, Zap } from 'lucide-react'
import { cityOptions } from '../../data/parkingListings'

export default function ParkingFilters({ filters, onChange, onReset, activeCount = 0 }) {
  const update = (field, value) => onChange({ ...filters, [field]: value })

  return (
    <aside className="rounded-[2rem] border border-black/[.06] bg-white p-6 shadow-sm shadow-black/5 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <div>
          <p className="flex items-center gap-2 text-lg font-extrabold tracking-[-.03em]">Refine your search {activeCount > 0 && <span className="grid size-6 place-items-center rounded-full bg-orange text-xs text-ink" aria-label={`${activeCount} active filters`}>{activeCount}</span>}</p>
          <p className="mt-1 text-sm text-muted">Only show spots that fit.</p>
        </div>
        <button onClick={onReset} className="grid size-10 place-items-center rounded-full bg-cream text-brand transition hover:bg-brand hover:text-white" aria-label="Reset filters"><RotateCcw size={17} /></button>
      </div>

      <div className="mt-7 space-y-7">
        <FilterSelect label="City" value={filters.city} onChange={(value) => update('city', value)} options={cityOptions} icon={MapPin} active={filters.city !== 'All'} />

        <label className="block">
          <span className="flex items-center justify-between text-sm font-bold"><span>Price range</span><span className="text-brand">Up to ₹{filters.maxPrice}/hr</span></span>
          <input type="range" min="30" max="150" step="5" value={filters.maxPrice} onChange={(event) => update('maxPrice', Number(event.target.value))} className="parking-range mt-4 w-full" />
        </label>
        <label className="block">
          <span className="flex items-center justify-between text-sm font-bold"><span>Distance</span><span className="text-brand">Within {filters.maxDistance} km</span></span>
          <input type="range" min="1" max="10" step="1" value={filters.maxDistance} onChange={(event) => update('maxDistance', Number(event.target.value))} className="parking-range mt-4 w-full" />
        </label>

        <FilterSelect label="Parking style" value={filters.type} onChange={(value) => update('type', value)} options={['All', 'Covered', 'Open']} active={filters.type !== 'All'} />
        <FilterSelect label="Vehicle type" value={filters.vehicleType} onChange={(value) => update('vehicleType', value)} options={['All', 'Car', 'SUV', 'Bike', 'Van']} icon={CarFront} active={filters.vehicleType !== 'All'} />

        <div className="space-y-3 border-t border-black/[.06] pt-6">
          <Toggle label="EV charging" icon={Zap} checked={filters.evCharging} onChange={(checked) => update('evCharging', checked)} />
          <Toggle label="Security available" icon={ShieldCheck} checked={filters.security} onChange={(checked) => update('security', checked)} />
        </div>
      </div>
    </aside>
  )
}

function FilterSelect({ label, value, onChange, options, icon: Icon, active }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-sm font-bold">{Icon && <Icon size={17} className="text-brand" />}{label}</span>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(event.target.value)} className={`min-h-12 w-full appearance-none rounded-xl border px-4 pr-10 text-sm font-bold outline-none transition focus:border-brand ${active ? 'border-brand/35 bg-brand/[.07] text-brand' : 'border-black/10 bg-cream'}`}>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
      </span>
    </label>
  )
}

function Toggle({ label, icon: Icon, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl px-1 py-2">
      <span className="flex items-center gap-3 text-sm font-bold"><Icon size={18} className="text-brand" />{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span className="relative h-7 w-12 rounded-full bg-black/10 transition peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition after:content-[''] peer-checked:after:translate-x-5" />
    </label>
  )
}
