import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2" aria-label="SpotNow home">
      <span className={`grid size-9 place-items-center rounded-full transition-all duration-300 group-hover:-rotate-6 ${light ? 'bg-white text-brand' : 'bg-brand text-white'}`}>
        <MapPin size={18} strokeWidth={2.5} />
      </span>
      <span className={`text-xl font-extrabold tracking-[-0.04em] transition-colors duration-300 ${light ? 'text-white' : 'text-ink'}`}>SpotNow</span>
    </Link>
  )
}
