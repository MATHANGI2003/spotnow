import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CircleParking, MapPin, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../../data/categories'
import CategoryCard from './CategoryCard'
import Reveal from '../ui/Reveal'

export default function InteractiveCategories() {
  const [activeIndex, setActiveIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const activeCategory = categories[activeIndex]

  return (
    <section id="spaces" className="scene relative isolate overflow-hidden bg-brand-dark py-24 text-white sm:py-32 lg:py-40">
      <div className="absolute inset-0 -z-10 bg-brand-dark" />
      <AnimatePresence initial={false} mode="sync">
        <motion.img
          key={activeCategory.image}
          src={activeCategory.image}
          alt=""
          aria-hidden="true"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.38, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,31,23,.97)_0%,rgba(11,31,23,.86)_46%,rgba(11,31,23,.48)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-brand-dark/65 to-transparent" />

      <div className="page-shell">
        <div className="mb-14 max-w-3xl sm:mb-18">
          <Reveal as="p" className="text-sm font-extrabold uppercase tracking-[.18em] text-orange">Explore SpotNow</Reveal>
          <Reveal as="h2" delay={0.08} className="mt-4 text-balance text-4xl font-extrabold leading-[1.04] tracking-[-.05em] sm:text-5xl lg:text-6xl">
            One marketplace. Four ways to make space work for you.
          </Reveal>
        </div>

        <div className="grid gap-10 lg:grid-cols-[.78fr_1.22fr] lg:items-end lg:gap-16">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {categories.map((category, index) => (
              <CategoryCard key={category.title} category={category} active={activeIndex === index} index={index} onSelect={() => setActiveIndex(index)} />
            ))}
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border border-white/15 bg-black/15 p-7 shadow-2xl shadow-black/25 backdrop-blur-sm sm:min-h-[520px] sm:p-10 lg:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory.title}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex min-h-[350px] flex-col justify-end sm:min-h-[440px]"
              >
                <div className="mb-auto flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/15 px-4 py-2 text-sm font-bold text-white/75 backdrop-blur-md">
                    <MapPin size={16} /> Available near you
                  </span>
                  <Sparkles size={22} style={{ color: activeCategory.accent }} />
                </div>
                <p className="text-sm font-extrabold uppercase tracking-[.18em]" style={{ color: activeCategory.accent }}>{activeCategory.eyebrow}</p>
                <h3 className="mt-3 text-4xl font-extrabold tracking-[-.05em] sm:text-6xl">{activeCategory.title}</h3>
                <p className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">{activeCategory.description}</p>
                {activeCategory.title === 'Parking spaces' && (
                  <Link to="/parking" className="mt-8 inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-full bg-orange px-6 text-sm font-extrabold text-ink transition duration-300 hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
                    <CircleParking size={19} /> Explore parking
                  </Link>
                )}
                {activeCategory.title !== 'Parking spaces' && (
                  <span className="mt-8 inline-flex min-h-11 w-fit items-center rounded-full border border-white/20 bg-white/10 px-5 text-sm font-extrabold text-white/80 backdrop-blur-md">Coming soon</span>
                )}
                <div className="mt-8 h-1 w-20 rounded-full" style={{ backgroundColor: activeCategory.accent }} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
