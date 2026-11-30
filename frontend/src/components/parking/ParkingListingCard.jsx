import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { CarFront, Heart, MapPin, ShieldCheck, Star, Zap } from 'lucide-react'

export default function ParkingListingCard({ listing, index }) {
  const shouldReduceMotion = useReducedMotion()
  const [saved, setSaved] = useState(false)

  return (
    <motion.article
      layout
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.45, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group overflow-hidden rounded-[1.75rem] border border-black/[.06] bg-white shadow-sm shadow-black/5 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10"
    >
      <div className="relative overflow-hidden">
        <img src={listing.image} alt={listing.name} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm backdrop-blur-md ${listing.available ? 'bg-white/90 text-brand' : 'bg-ink/85 text-white'}`}>
            {listing.available ? 'Available now' : 'Currently full'}
          </span>
          <span className="rounded-full bg-ink/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">{listing.type}</span>
        </div>
        <motion.button
          type="button"
          whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
          onClick={() => setSaved((current) => !current)}
          aria-label={saved ? `Remove ${listing.name} from saved spaces` : `Save ${listing.name}`}
          aria-pressed={saved}
          className={`absolute bottom-4 right-4 grid size-11 place-items-center rounded-full shadow-lg backdrop-blur-md transition ${saved ? 'bg-brand text-white' : 'bg-white/90 text-ink hover:bg-white'}`}
        >
          <Heart size={18} className={saved ? 'fill-current' : ''} />
        </motion.button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold tracking-[-.035em] text-ink">{listing.name}</h3>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin size={15} className="text-brand" />{listing.location}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-extrabold"><Star size={16} className="fill-orange text-orange" />{listing.rating}</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {listing.evCharging && <Facility icon={Zap} label="EV" />}
          {listing.security && <Facility icon={ShieldCheck} label="Secure" />}
          <Facility icon={CarFront} label={listing.vehicleTypes.slice(0, 2).join(' · ')} />
        </div>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-black/[.06] pt-5">
          <div>
            <p className="text-sm text-muted">{listing.distance} km away</p>
            <p className="mt-1 text-xl font-extrabold tracking-[-.03em]">₹{listing.pricePerHour}<span className="text-sm font-semibold text-muted"> / hour</span></p>
          </div>
          <Link to={`/parking/${listing.id}`} className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-extrabold text-white transition hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            View details
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

function Facility({ icon: Icon, label }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-ink/75"><Icon size={14} className="text-brand" />{label}</span>
}
