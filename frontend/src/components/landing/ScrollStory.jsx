import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { BriefcaseBusiness, CircleParking, Coffee, Hotel } from 'lucide-react'

const moments = [
  { time: '08:30', label: 'Start fresh', title: 'A table that turns into momentum.', text: 'Find a welcoming cafe when home feels too quiet and the office feels too far.', image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=2200&q=90', icon: Coffee, accent: '#F29A54' },
  { time: '13:00', label: 'Pause well', title: 'A private room. A proper reset.', text: 'Step away from the noise with a comfortable room that gives your day room to breathe.', image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2200&q=90', icon: Hotel, accent: '#E8D9C5' },
  { time: '16:30', label: 'Come together', title: 'The right room changes the conversation.', text: 'Give ideas a place to land with workspaces designed for focus, clarity, and connection.', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2200&q=90', icon: BriefcaseBusiness, accent: '#8CB29C' },
  { time: '19:00', label: 'Arrive easier', title: 'Less circling. More getting there.', text: 'Reserve a trusted parking spot near where your evening is already taking you.', image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=2200&q=90', icon: CircleParking, accent: '#EAB47F' },
]

export default function ScrollStory() {
  const sectionRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const nextIndex = Math.min(moments.length - 1, Math.floor(progress * moments.length))
    setActiveIndex((current) => current === nextIndex ? current : nextIndex)
  })

  const activeMoment = moments[activeIndex]
  const Icon = activeMoment.icon

  return (
    <section ref={sectionRef} className="relative h-[340vh] bg-brand-dark text-white" aria-label="A day with SpotNow">
      <div className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden">
        <AnimatePresence initial={false} mode="sync">
          <motion.img key={activeMoment.image} src={activeMoment.image} alt="" aria-hidden="true" initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 size-full object-cover" />
        </AnimatePresence>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,29,21,.97)_0%,rgba(8,29,21,.82)_46%,rgba(8,29,21,.24)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/65 via-transparent to-black/20" />

        <div className="page-shell relative flex h-full items-center py-24">
          <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_auto]">
            <AnimatePresence mode="wait">
              <motion.div key={activeMoment.title} initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -20 }} transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }} className="max-w-4xl">
                <div className="flex items-center gap-4">
                  <span className="grid size-13 place-items-center rounded-2xl text-ink" style={{ backgroundColor: activeMoment.accent }}><Icon size={23} /></span>
                  <div><p className="text-sm font-extrabold uppercase tracking-[.18em]" style={{ color: activeMoment.accent }}>{activeMoment.label}</p><p className="mt-1 text-sm font-bold text-white/45">{activeMoment.time} · A day with SpotNow</p></div>
                </div>
                <h2 className="mt-8 max-w-4xl text-balance text-5xl font-extrabold leading-[.96] tracking-[-.062em] sm:text-6xl lg:text-[5.5rem]">{activeMoment.title}</h2>
                <p className="mt-7 max-w-xl text-lg leading-8 text-white/68 sm:text-xl">{activeMoment.text}</p>
              </motion.div>
            </AnimatePresence>

            <div className="hidden flex-col gap-5 lg:flex" aria-label={`Scene ${activeIndex + 1} of ${moments.length}`}>
              {moments.map((moment, index) => (
                <button key={moment.time} type="button" onClick={() => setActiveIndex(index)} aria-label={`Show ${moment.label} scene`} aria-pressed={activeIndex === index} className="group flex items-center gap-3">
                  <span className={`text-xs font-extrabold transition ${activeIndex === index ? 'text-white' : 'text-white/35'}`}>{moment.time}</span>
                  <span className={`h-px transition-all duration-500 ${activeIndex === index ? 'w-14 bg-orange' : 'w-6 bg-white/25 group-hover:w-9'}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="absolute inset-x-5 bottom-7 sm:inset-x-8 lg:inset-x-12">
            <div className="flex gap-2" aria-hidden="true">
              {moments.map((moment, index) => <span key={moment.time} className={`h-1 flex-1 overflow-hidden rounded-full ${index <= activeIndex ? 'bg-white/30' : 'bg-white/12'}`}><motion.span animate={{ scaleX: index <= activeIndex ? 1 : 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.5 }} className="block h-full origin-left bg-orange" /></span>)}
            </div>
            <div className="mt-4 flex items-center justify-between text-xs font-extrabold uppercase tracking-[.14em] text-white/40"><span>One day</span><span>{String(activeIndex + 1).padStart(2, '0')} / 04</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
