import { motion, useReducedMotion } from 'framer-motion'

export default function CategoryCard({ category, active, onSelect, index }) {
  const Icon = category.icon
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      aria-pressed={active}
      className={`group relative overflow-hidden rounded-[1.5rem] border p-4 text-left transition-colors duration-500 sm:p-5 ${active ? 'border-white/30 bg-white/[.12]' : 'border-white/10 bg-white/[.035] hover:bg-white/[.07]'}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.65, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center gap-4">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-500"
          style={{ backgroundColor: active ? category.accent : 'rgba(255,255,255,.09)', color: active ? '#242424' : 'white' }}
        >
          <Icon size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block text-xs font-bold uppercase tracking-[.14em] transition-colors ${active ? 'text-white/60' : 'text-white/40'}`}>{category.eyebrow}</span>
          <span className="mt-1 block text-base font-extrabold text-white sm:text-lg">{category.title}</span>
        </span>
        <span className={`size-2.5 shrink-0 rounded-full border transition-all duration-500 ${active ? 'scale-100 border-transparent' : 'scale-75 border-white/35'}`} style={{ backgroundColor: active ? category.accent : 'transparent' }} />
      </div>
      {active && <motion.span layoutId="active-category" className="absolute inset-x-5 bottom-0 h-0.5 rounded-full" style={{ backgroundColor: category.accent }} />}
    </motion.button>
  )
}
