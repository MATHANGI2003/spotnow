import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CarFront, Map, MapPin, SlidersHorizontal, X } from 'lucide-react'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import ParkingEmptyState from '../components/parking/ParkingEmptyState'
import ParkingFilters from '../components/parking/ParkingFilters'
import ParkingListingCard from '../components/parking/ParkingListingCard'
import ParkingMap from '../components/parking/ParkingMap'
import ParkingSearch from '../components/parking/ParkingSearch'
import { cityOptions, parkingFilterDefaults, parkingListings as fallbackListings } from '../data/parkingListings'
import { fetchListings } from '../utils/parkingApi'

export default function ParkingDiscoveryPage() {
  const [search, setSearch] = useState({ location: '', date: '', entryTime: '', duration: '2' })
  const [filters, setFilters] = useState(parkingFilterDefaults)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [listings, setListings] = useState(fallbackListings)
  const [loading, setLoading] = useState(true)
  const [apiWarning, setApiWarning] = useState('')
  const [selectedId, setSelectedId] = useState(fallbackListings[0].id)

  useEffect(() => {
    if (!mapOpen) return undefined
    const handleKeyDown = (event) => event.key === 'Escape' && setMapOpen(false)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mapOpen])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadListings() {
      setLoading(true)
      try {
        const data = await fetchListings(
          {
            search: search.location.trim(),
            city: filters.city,
            maxPrice: filters.maxPrice,
            maxDistance: filters.maxDistance,
            type: filters.type,
            evCharging: filters.evCharging,
            security: filters.security,
            vehicleType: filters.vehicleType,
          },
          controller.signal,
        )
        if (!active) return
        setListings(Array.isArray(data?.listings) ? data.listings : [])
        setApiWarning('')
      } catch (error) {
        if (error?.name === 'AbortError' || !active) return
        const term = search.location.trim().toLowerCase()
        const locallyFiltered = fallbackListings.filter((listing) => {
          const matchesCity = filters.city === 'All' || listing.city === filters.city
          const matchesLocation = !term || [listing.name, listing.location, listing.area, listing.city, listing.state].some((value) => value.toLowerCase().includes(term))
          const matchesPrice = listing.pricePerHour <= filters.maxPrice
          const matchesDistance = listing.distance <= filters.maxDistance
          const matchesType = filters.type === 'All' || listing.type === filters.type
          const matchesEv = !filters.evCharging || listing.evCharging
          const matchesSecurity = !filters.security || listing.security
          const matchesVehicle = filters.vehicleType === 'All' || listing.vehicleTypes.includes(filters.vehicleType)
          return matchesCity && matchesLocation && matchesPrice && matchesDistance && matchesType && matchesEv && matchesSecurity && matchesVehicle
        })
        setListings(locallyFiltered)
        setApiWarning('Live server unavailable — showing offline parking catalog.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadListings()
    return () => {
      active = false
      controller.abort()
    }
  }, [search.location, filters])

  useEffect(() => {
    if (listings.length && !listings.some((item) => item.id === selectedId)) {
      setSelectedId(listings[0].id)
    }
  }, [listings, selectedId])

  const activeFilterCount = useMemo(() => [
    filters.city !== parkingFilterDefaults.city,
    filters.maxPrice !== parkingFilterDefaults.maxPrice,
    filters.maxDistance !== parkingFilterDefaults.maxDistance,
    filters.type !== parkingFilterDefaults.type,
    filters.evCharging,
    filters.security,
    filters.vehicleType !== parkingFilterDefaults.vehicleType,
  ].filter(Boolean).length, [filters])

  const resetAll = () => {
    setFilters(parkingFilterDefaults)
    setSearch((current) => ({ ...current, location: '' }))
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar page="parking" />
      <main>
        <section className="relative overflow-hidden bg-cream pb-18 pt-36 sm:pb-24 sm:pt-44">
          <div className="absolute right-[-8rem] top-20 size-[28rem] rounded-full border-[5rem] border-brand/[.035]" />
          <div className="absolute -left-28 bottom-[-12rem] size-96 rounded-full bg-orange/[.08] blur-3xl" />
          <div className="page-shell relative">
            <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="max-w-4xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-extrabold text-brand"><CarFront size={17} /> Bengaluru & Chennai · Parking with less circling</p>
              <h1 className="text-balance text-5xl font-extrabold leading-[.98] tracking-[-.06em] text-ink sm:text-6xl lg:text-7xl">Find your perfect parking spot.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted sm:text-xl">Search trusted spaces across Bengaluru and Chennai, compare what matters, and get your day moving.</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }} className="mt-10">
              <ParkingSearch onSearch={setSearch} />
            </motion.div>
          </div>
        </section>

        <section id="parking-results" className="border-t border-black/[.05] bg-[#f6f2e9] py-14 sm:py-18">
          <div className="page-shell">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Parking near you</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-[-.045em] sm:text-4xl">
                  {loading ? 'Finding spots…' : `${listings.length} ${listings.length === 1 ? 'spot' : 'spots'} ready to compare`}
                </h2>
                {search.location && <p className="mt-2 text-sm text-muted">Showing matches for “{search.location}”</p>}
                {apiWarning && <p className="mt-2 text-xs font-bold text-[#8a4a16]">{apiWarning}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-full border border-black/10 bg-white p-1" role="group" aria-label="Filter by city">
                  {cityOptions.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setFilters((current) => ({ ...current, city }))}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition ${
                        filters.city === city ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {city !== 'All' && <MapPin size={13} />}
                      {city === 'All' ? 'All cities' : city}
                    </button>
                  ))}
                </div>
                <button onClick={() => setMapOpen(true)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-extrabold text-white shadow-lg shadow-brand/15 transition hover:-translate-y-0.5 hover:bg-brand-dark">
                  <Map size={18} /> View city map
                </button>
                <button onClick={() => setFiltersOpen((open) => !open)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-5 text-sm font-extrabold text-ink lg:hidden">
                  <SlidersHorizontal size={17} /> {filtersOpen ? 'Hide filters' : 'Show filters'}{activeFilterCount > 0 && <span className="grid size-6 place-items-center rounded-full bg-orange text-xs text-ink">{activeFilterCount}</span>}
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr] xl:grid-cols-[260px_minmax(0,1fr)]">
              <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}><ParkingFilters filters={filters} onChange={setFilters} onReset={resetAll} activeCount={activeFilterCount} /></div>
              <div className="min-w-0">
                <AnimatePresence mode="popLayout">
                  {listings.length ? (
                    <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {listings.map((listing, index) => <ParkingListingCard key={listing.id} listing={listing} index={index} />)}
                    </motion.div>
                  ) : !loading ? (
                    <ParkingEmptyState key="empty" onReset={resetAll} />
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer page="parking" />

      <AnimatePresence>
        {mapOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/65 p-3 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="City parking map"
            onClick={() => setMapOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-6xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button onClick={() => setMapOpen(false)} className="absolute right-4 top-4 z-30 grid size-11 place-items-center rounded-full bg-ink text-white shadow-xl transition hover:bg-brand" aria-label="Close city map">
                <X size={20} />
              </button>
              <ParkingMap listings={listings} selectedId={selectedId} onSelect={setSelectedId} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
