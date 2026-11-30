import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Coffee } from 'lucide-react'
import Reveal from '../ui/Reveal'

export default function CafeStory() {
  const sectionRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? ['0%', '0%'] : ['-5%', '5%'])
  const imageScale = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [1, 1] : [1.08, 1])

  return (
    <section ref={sectionRef} className="scene relative flex min-h-[85vh] items-end overflow-hidden bg-[#4b2f20] py-20 text-white sm:items-center">
      <motion.img
        style={{ y: imageY, scale: imageScale }}
        src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=2200&q=90"
        alt="A warm, inviting cafe interior"
        className="absolute -inset-y-[8%] left-0 h-[116%] w-full object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(38,25,17,.86)_0%,rgba(38,25,17,.57)_48%,rgba(38,25,17,.18)_100%)]" />
      <div className="absolute inset-0 bg-black/10" />
      <div className="page-shell relative z-10 py-16 sm:py-24">
        <div className="max-w-2xl">
          <Reveal className="mb-6 grid size-14 place-items-center rounded-2xl bg-orange text-ink shadow-lg shadow-black/15">
            <Coffee size={25} />
          </Reveal>
          <Reveal as="p" delay={0.06} className="text-sm font-extrabold uppercase tracking-[.18em] text-orange">A change of scene</Reveal>
          <Reveal as="h2" delay={0.12} className="mt-4 text-balance text-5xl font-extrabold leading-[1.02] tracking-[-.055em] sm:text-6xl lg:text-7xl">
            The right space can change the pace of your day.
          </Reveal>
          <Reveal as="p" delay={0.2} className="mt-7 max-w-xl text-lg leading-8 text-white/75">
            Step into a welcoming cafe for a focused hour, a casual meeting, or simply a fresh point of view.
          </Reveal>
        </div>
      </div>
    </section>
  )
}
