import { CheckCircle2, Store } from 'lucide-react'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'

export default function HostCta() {
  return (
    <section id="list-your-space" className="scene section-space bg-cream">
      <div className="page-shell">
        <Reveal className="relative overflow-hidden rounded-[2.5rem] bg-brand px-7 py-12 text-white shadow-2xl shadow-brand/10 sm:px-12 lg:px-16 lg:py-16">
          <div className="absolute -right-16 -top-24 size-80 rounded-full border-[55px] border-white/[.05]" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <div className="mb-6 grid size-13 place-items-center rounded-2xl bg-orange text-ink"><Store size={24} /></div>
              <p className="text-sm font-bold uppercase tracking-[.16em] text-white/65">For space owners</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">Let your empty space do more.</h2>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
                {['Reach people nearby', 'Choose your availability', 'Stay in control'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-orange" />{item}</span>
                ))}
              </div>
            </div>
            <Button type="button" disabled variant="secondary" className="justify-self-start px-8 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 lg:justify-self-end">Owner tools coming soon</Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
