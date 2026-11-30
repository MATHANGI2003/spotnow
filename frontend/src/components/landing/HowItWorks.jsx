import { CalendarCheck2, MapPinned, Sparkles } from 'lucide-react'
import Reveal from '../ui/Reveal'

const steps = [
  { icon: MapPinned, title: 'Find your fit', text: 'Browse spaces by location and choose the kind of place your day calls for.' },
  { icon: CalendarCheck2, title: 'Book in moments', text: 'Pick a time that works and reserve your space with a simple, clear flow.' },
  { icon: Sparkles, title: 'Make it yours', text: 'Arrive, settle in, and use the space on your terms for as long as you booked.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scene section-space bg-white">
      <div className="page-shell">
        <div className="max-w-2xl">
          <Reveal as="p" className="eyebrow">Simple by design</Reveal>
          <Reveal as="h2" delay={0.08} className="section-title">A better space, in three easy steps.</Reveal>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 0.1}>
            <article className="h-full rounded-[1.75rem] border border-black/[.06] bg-cream p-8 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/5">
              <div className="grid size-13 place-items-center rounded-2xl bg-brand text-white"><Icon size={23} /></div>
              <h3 className="mt-8 text-xl font-extrabold tracking-[-.03em]">{title}</h3>
              <p className="mt-3 leading-7 text-muted">{text}</p>
            </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
