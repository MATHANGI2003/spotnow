import { CircleParking, Compass } from 'lucide-react'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'

export default function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-dark py-24 text-white sm:py-32 lg:py-40">
      <img src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=2200&q=88" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(9,34,24,.98)_0%,rgba(9,34,24,.82)_55%,rgba(9,34,24,.48)_100%)]" />
      <div className="page-shell">
        <Reveal className="max-w-4xl">
          <p className="text-sm font-extrabold uppercase tracking-[.18em] text-orange">Your next place is already here</p>
          <h2 className="mt-5 text-balance text-5xl font-extrabold leading-[.96] tracking-[-.06em] sm:text-6xl lg:text-8xl">Stop looking for space. Start using it.</h2>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/68 sm:text-xl">Parking is live now, with more ways to find your place arriving soon.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button to="/parking" className="gap-2 bg-orange px-7 text-ink hover:bg-white focus-visible:outline-orange"><CircleParking size={19} />Explore parking</Button>
            <Button href="#spaces" variant="secondary" className="gap-2 border border-white/20 bg-white/10 px-7 text-white backdrop-blur-xl hover:bg-white hover:text-ink"><Compass size={19} />View all spaces</Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
