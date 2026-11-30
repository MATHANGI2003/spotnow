import { useEffect, useMemo, useState } from 'react'
import { LocateFixed, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ParkingMap({ listings, selectedId, onSelect }) {
  const availableCities = useMemo(
    () => Array.from(new Set(listings.map((item) => item.city).filter(Boolean))),
    [listings],
  )
  const [mapCity, setMapCity] = useState(() => availableCities[0] || 'Bengaluru')

  useEffect(() => {
    if (availableCities.length && !availableCities.includes(mapCity)) {
      setMapCity(availableCities[0])
    }
  }, [availableCities, mapCity])

  const cityListings = useMemo(() => {
    if (availableCities.length <= 1) return listings
    return listings.filter((item) => item.city === mapCity)
  }, [listings, availableCities.length, mapCity])

  const selected = cityListings.find((listing) => listing.id === selectedId) || cityListings[0]
  const activeCityLabel = availableCities.length === 1 ? availableCities[0] : mapCity

  return (
    <section className="relative min-h-[62vh] overflow-hidden rounded-[2rem] border border-black/[.06] bg-[#dfe8dc] shadow-lg shadow-brand/10" aria-label="Map of parking locations and hourly rates">
      <div className="parking-map-grid absolute inset-0 opacity-80" />
      <div className="absolute left-[-8%] top-[31%] h-12 w-[116%] rotate-[-8deg] border-y-8 border-white/80 bg-[#c8d3c5] shadow-sm" />
      <div className="absolute left-[48%] top-[-10%] h-[120%] w-11 rotate-[8deg] border-x-8 border-white/80 bg-[#c8d3c5] shadow-sm" />
      <div className="absolute left-[7%] top-[68%] h-8 w-[90%] rotate-[5deg] border-y-4 border-white/75 bg-[#d1dbce]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(250,248,243,.8),transparent_32%)]" />

      <div className="absolute left-5 top-5 z-20 flex flex-col gap-2 rounded-2xl bg-white/90 p-4 shadow-lg backdrop-blur-md">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.14em] text-brand">City parking view</p>
          <p className="mt-1 text-sm font-bold text-ink">{activeCityLabel} · Hourly rates</p>
        </div>
        {availableCities.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {availableCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setMapCity(city)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                  mapCity === city ? 'bg-brand text-white' : 'bg-cream text-ink hover:bg-brand/10'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => cityListings[0] && onSelect(cityListings[0].id)}
        className="absolute right-18 top-5 z-20 grid size-11 place-items-center rounded-full bg-white text-brand shadow-lg transition hover:bg-brand hover:text-white"
        aria-label="Centre map"
      >
        <LocateFixed size={19} />
      </button>

      {cityListings.map((listing) => (
        <button
          key={listing.id}
          onClick={() => onSelect(listing.id)}
          className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-3 py-2 text-xs font-extrabold shadow-lg transition duration-300 hover:z-20 hover:-translate-y-[58%] ${selected?.id === listing.id ? 'border-orange bg-orange text-ink' : 'border-white bg-brand text-white'}`}
          style={{ left: `${listing.marker.x}%`, top: `${listing.marker.y}%` }}
          aria-label={`${listing.name}, ₹${listing.pricePerHour} per hour`}
        >
          ₹{listing.pricePerHour}
        </button>
      ))}

      {selected ? (
        <div className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-2xl backdrop-blur-md sm:left-5 sm:right-auto sm:max-w-md sm:p-4">
          <img src={selected.image} alt="" className="size-16 shrink-0 rounded-xl object-cover sm:size-20" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold text-ink">{selected.name}</p>
            <p className="mt-1 flex items-center gap-2 text-xs font-bold text-muted"><span className="inline-flex items-center gap-1"><Star size={13} className="fill-orange text-orange" />{selected.rating}</span><span>{selected.city} · {selected.distance} km away</span></p>
            <p className="mt-1 text-sm font-extrabold text-brand">₹{selected.pricePerHour} / hour</p>
          </div>
          <Link to={`/parking/${selected.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-brand px-4 text-xs font-extrabold text-white">View</Link>
        </div>
      ) : (
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-muted shadow-lg backdrop-blur-md"><MapPin size={14} className="text-orange" />No matching spots</div>
      )}
    </section>
  )
}
