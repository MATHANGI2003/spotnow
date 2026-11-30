import { MapPin } from 'lucide-react'

export default function ParkingLocation({ listing }) {
  return (
    <section className="py-12">
      <h2 className="text-2xl font-extrabold tracking-[-.04em]">Where you’ll park</h2>
      <p className="mt-3 font-bold text-ink">{listing.address}</p>
      <p className="mt-1 text-sm text-muted">Approximately {listing.distance} km from your searched area</p>
      <div className="parking-location-map relative mt-7 min-h-[340px] overflow-hidden rounded-[2rem] border border-black/[.06] bg-[#dfe8dc]">
        <div className="absolute inset-0 opacity-80 parking-map-grid" />
        <div className="absolute left-[-5%] top-[42%] h-12 w-[110%] -rotate-6 border-y-8 border-white/80 bg-[#c8d3c5]" />
        <div className="absolute left-[56%] top-[-10%] h-[120%] w-12 rotate-12 border-x-8 border-white/80 bg-[#c8d3c5]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(250,248,243,.8),transparent_32%)]" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full border-4 border-white bg-orange text-ink shadow-xl"><MapPin size={27} /></span>
          <span className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-extrabold shadow-lg">{listing.area}</span>
        </div>
        <p className="absolute bottom-4 left-4 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-muted shadow-sm backdrop-blur">Approximate location · No map API</p>
      </div>
    </section>
  )
}
