import { BadgeCheck, Camera, CarFront, Clock3, ParkingCircle, ShieldCheck, Zap } from 'lucide-react'

export default function ParkingFeatures({ listing }) {
  const features = [
    { label: `${listing.type} parking`, icon: ParkingCircle, show: true },
    { label: listing.vehicleTypes.join(', '), icon: CarFront, show: true },
    { label: 'Security available', icon: ShieldCheck, show: listing.security },
    { label: 'CCTV monitored', icon: Camera, show: listing.cctv },
    { label: 'EV charging', icon: Zap, show: listing.evCharging },
    { label: '24/7 access', icon: Clock3, show: listing.access24Hours },
  ].filter((feature) => feature.show)

  return (
    <section className="border-y border-black/[.07] py-10">
      <h2 className="text-2xl font-extrabold tracking-[-.04em]">What this space offers</h2>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {features.map(({ label, icon: Icon }) => <Feature key={label} label={label} icon={Icon} />)}
        {listing.facilities.filter((facility) => !['CCTV', 'EV charging', '24/7 access', 'Covered'].includes(facility)).map((facility) => <Feature key={facility} label={facility} icon={BadgeCheck} />)}
      </div>
    </section>
  )
}

function Feature({ label, icon: Icon }) {
  return <div className="flex items-center gap-4 rounded-2xl bg-white p-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon size={20} /></span><span className="font-bold text-ink">{label}</span></div>
}
