import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { BriefcaseBusiness, CircleParking, Coffee, Compass, Hotel, Sparkles } from 'lucide-react'
import Button from '../ui/Button'

const spaceTypes = [
  { icon: Coffee, label: 'Cafes', status: 'Soon' },
  { icon: Hotel, label: 'Hotel rooms', status: 'Soon' },
  { icon: BriefcaseBusiness, label: 'Workspaces', status: 'Soon' },
  { icon: CircleParking, label: 'Parking', status: 'Live', live: true },
]

export default function Hero() {
  const heroRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const imageScale = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [1, 1] : [1, 1.14])
  const imageY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? ['0%', '0%'] : ['0%', '8%'])
  const contentY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, 110])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.76], [1, shouldReduceMotion ? 1 : 0])
  const entrance = shouldReduceMotion ? {} : { initial: { opacity: 0, y: 32 }, animate: { opacity: 1, y: 0 } }

  return (
    <section ref={heroRef} className="relative flex min-h-[900px] items-end overflow-hidden bg-brand-dark text-white sm:min-h-[860px] lg:min-h-screen lg:items-center">
      <motion.img
        style={{ scale: imageScale, y: imageY }}
        src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2400&q=92"
        alt="A serene, light-filled modern space"
        fetchPriority="high"
        className="absolute -inset-y-[8%] left-0 h-[116%] w-full object-cover object-center will-change-transform"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,37,26,.96)_0%,rgba(10,37,26,.78)_44%,rgba(10,37,26,.24)_78%,rgba(10,37,26,.12)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,27,20,.78)_0%,transparent_48%,rgba(8,27,20,.2)_100%)]" />
      <div className="absolute -right-24 top-24 size-80 rounded-full bg-orange/20 blur-[100px]" />

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="page-shell relative z-10 w-full pb-10 pt-36 sm:pb-14 sm:pt-40 lg:py-40">
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <div className="max-w-4xl">
            <motion.p {...entrance} transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }} className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-extrabold backdrop-blur-xl">
              <Sparkles size={16} className="text-orange" /> Your city has room for more
            </motion.p>
            <motion.h1 {...entrance} transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl text-balance text-[3.65rem] font-extrabold leading-[.9] tracking-[-.072em] sm:text-7xl lg:text-[6.4rem]">
              Space, exactly when life needs it.
            </motion.h1>
            <motion.p {...entrance} transition={{ duration: 0.8, delay: 0.27, ease: [0.22, 1, 0.36, 1] }} className="mt-7 max-w-xl text-lg leading-8 text-white/72 sm:text-xl">
              Discover overlooked places with extraordinary potential—ready to work, rest, meet, or park on your terms.
            </motion.p>
            <motion.div {...entrance} transition={{ duration: 0.8, delay: 0.38, ease: [0.22, 1, 0.36, 1] }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button to="/parking" className="gap-2 bg-orange px-7 text-ink hover:bg-white focus-visible:outline-orange"><CircleParking size={19} />Find parking</Button>
              <Button href="#spaces" variant="secondary" className="gap-2 border border-white/20 bg-white/10 px-7 text-white backdrop-blur-xl hover:bg-white hover:text-ink"><Compass size={19} />Explore spaces</Button>
            </motion.div>
          </div>

          <motion.aside {...entrance} transition={{ duration: 0.85, delay: 0.48, ease: [0.22, 1, 0.36, 1] }} className="rounded-[2rem] border border-white/15 bg-black/20 p-4 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-5">
            <div className="flex items-center justify-between px-2 pb-4">
              <div><p className="text-sm font-extrabold">Choose your kind of space</p><p className="mt-1 text-sm text-white/50">One city. More possibilities.</p></div>
              <span className="size-2.5 rounded-full bg-orange shadow-[0_0_0_6px_rgba(242,154,84,.14)]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {spaceTypes.map(({ icon: Icon, label, status, live }) => (
                <div key={label} className={`rounded-[1.35rem] border p-4 transition ${live ? 'border-orange/45 bg-orange text-ink' : 'border-white/10 bg-white/[.06] text-white'}`}>
                  <div className="flex items-start justify-between gap-3"><Icon size={21} /><span className={`text-[.65rem] font-extrabold uppercase tracking-[.12em] ${live ? 'text-ink/60' : 'text-white/35'}`}>{status}</span></div>
                  <p className="mt-6 text-sm font-extrabold">{label}</p>
                </div>
              ))}
            </div>
          </motion.aside>
        </div>

        <motion.div {...entrance} transition={{ duration: 0.7, delay: 0.65 }} className="mt-12 flex items-center gap-4 text-xs font-extrabold uppercase tracking-[.18em] text-white/45 lg:absolute lg:bottom-8 lg:left-12">
          <span className="relative h-12 w-px overflow-hidden bg-white/20"><motion.span animate={shouldReduceMotion ? undefined : { y: ['-100%', '120%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} className="absolute inset-x-0 top-0 h-7 bg-orange" /></span>
          Scroll to discover
        </motion.div>
      </motion.div>
    </section>
  )
}
