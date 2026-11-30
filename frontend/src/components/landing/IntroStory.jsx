import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Reveal from '../ui/Reveal'

export default function IntroStory() {
  const sectionRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const primaryY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [80, -60])
  const secondaryY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [40, -90])

  return (
    <section ref={sectionRef} className="scene scene-cream overflow-hidden bg-cream py-24 sm:py-32 lg:py-40">
      <div className="page-shell">
        <div className="grid items-center gap-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-24">
          <div className="max-w-xl">
            <Reveal as="p" className="eyebrow">Spaces for real life</Reveal>
            <Reveal as="h2" delay={0.08} className="section-title">Whatever you need space for, start here.</Reveal>
            <Reveal as="p" delay={0.16} className="mt-7 max-w-lg text-lg leading-8 text-muted">
              From a quiet corner to a place for the whole team, SpotNow brings useful local spaces into view—exactly when your day needs one.
            </Reveal>
            <Reveal delay={0.24} className="mt-10 flex items-center gap-4 text-sm font-extrabold uppercase tracking-[.16em] text-brand">
              <span className="h-px w-12 bg-orange" /> Find. Book. Use.
            </Reveal>
          </div>

          <div className="relative min-h-[520px] sm:min-h-[620px]">
            <motion.figure style={{ y: primaryY }} className="absolute right-0 top-6 w-[78%] overflow-hidden rounded-[2.5rem] shadow-2xl shadow-brand/10">
              <img
                src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=88"
                alt="A bright modern business space"
                loading="lazy"
                className="aspect-[4/5] size-full object-cover sm:aspect-[5/6]"
              />
            </motion.figure>
            <motion.figure style={{ y: secondaryY }} className="absolute bottom-0 left-0 w-[52%] overflow-hidden rounded-[2rem] border-8 border-cream shadow-2xl shadow-black/15">
              <img
                src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=88"
                alt="A comfortable hotel room"
                loading="lazy"
                className="aspect-[4/5] size-full object-cover"
              />
            </motion.figure>
            <Reveal delay={0.3} className="absolute bottom-10 right-0 rounded-2xl bg-white px-5 py-4 shadow-xl sm:right-8">
              <p className="text-sm font-extrabold text-ink">Space, on your terms.</p>
              <p className="mt-1 text-sm text-muted">Nearby and ready when you are.</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
