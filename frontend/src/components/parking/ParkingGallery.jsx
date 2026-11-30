import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'

export default function ParkingGallery({ images, name }) {
  const [activeIndex, setActiveIndex] = useState(null)
  const shouldReduceMotion = useReducedMotion()
  const open = activeIndex !== null

  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') setActiveIndex(null)
      if (event.key === 'ArrowRight') setActiveIndex((index) => (index + 1) % images.length)
      if (event.key === 'ArrowLeft') setActiveIndex((index) => (index - 1 + images.length) % images.length)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, images.length])

  return (
    <>
      <div className="relative grid min-h-[360px] gap-2 overflow-hidden rounded-[2rem] sm:min-h-[480px] md:grid-cols-4 md:grid-rows-2">
        {images.map((image, index) => (
          <button
            key={image}
            onClick={() => setActiveIndex(index)}
            className={`group relative overflow-hidden bg-brand/10 ${index === 0 ? 'min-h-[360px] md:col-span-2 md:row-span-2 md:min-h-0' : index === 3 ? 'hidden md:col-span-2 md:block' : 'hidden md:block'}`}
            aria-label={`Open ${name} photo ${index + 1}`}
          >
            <img src={image} alt={`${name} parking view ${index + 1}`} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.035]" />
            <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
          </button>
        ))}
        <button onClick={() => setActiveIndex(0)} className="absolute bottom-4 right-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-extrabold text-ink shadow-lg transition hover:bg-cream">
          <Images size={17} /> View all photos
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4 sm:p-10" role="dialog" aria-modal="true" aria-label={`${name} photo gallery`}>
            <button onClick={() => setActiveIndex(null)} className="absolute right-5 top-5 z-20 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-ink" aria-label="Close gallery"><X /></button>
            <button onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)} className="absolute left-4 z-20 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-ink sm:left-8" aria-label="Previous photo"><ChevronLeft /></button>
            <AnimatePresence mode="wait">
              <motion.img
                key={images[activeIndex]}
                src={images[activeIndex]}
                alt={`${name} enlarged parking view ${activeIndex + 1}`}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                className="max-h-[82vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl"
              />
            </AnimatePresence>
            <button onClick={() => setActiveIndex((activeIndex + 1) % images.length)} className="absolute right-4 z-20 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-ink sm:right-8" aria-label="Next photo"><ChevronRight /></button>
            <p className="absolute bottom-5 text-sm font-bold text-white/70">{activeIndex + 1} of {images.length}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
