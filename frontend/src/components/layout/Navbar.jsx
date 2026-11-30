import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Home, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import Logo from '../ui/Logo'

const navItems = [
  { label: 'Explore spaces', href: '#spaces' },
  { label: 'Parking', to: '/parking' },
  { label: 'My Bookings', to: '/my-bookings' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'List your space', href: '#list-your-space' },
]

const parkingNavItems = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Parking', to: '/parking' },
  { label: 'My Bookings', to: '/my-bookings' },
  { label: 'Browse spots', href: '/parking#parking-results' },
]

export default function Navbar({ page = 'landing' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const isParking = page === 'parking'
  const isBookings = page === 'bookings'
  const customerContext = isParking || isBookings
  const compact = scrolled || customerContext
  const items = customerContext ? parkingNavItems.map((item) => ({ ...item, active: isBookings ? item.label === 'My Bookings' : item.label === 'Parking' })) : navItems

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-40 px-3 sm:px-5"
      animate={{ y: compact ? 12 : 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.nav
        layout={!shouldReduceMotion}
        className={`mx-auto flex max-w-[1344px] items-center justify-between transition-[height,padding,background-color,border-color,box-shadow] duration-500 ${compact ? 'h-16 rounded-full border border-black/[.06] bg-cream/92 px-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:px-6' : 'h-24 px-2 sm:px-6'}`}
        aria-label="Main navigation"
      >
        <Logo light={!compact} />
        <div className="hidden items-center gap-9 lg:flex">
          {items.map((item) => <DesktopNavItem key={item.label} item={item} compact={compact} />)}
        </div>
        <div className="flex items-center gap-3">
          {customerContext ? (
            <Button to={isBookings ? '/parking' : '/'} variant="ghost" className="hidden min-h-10 px-5 sm:inline-flex">{isBookings ? 'Explore parking' : 'Back home'}</Button>
          ) : (
            <Button href="#spaces" variant={compact ? 'primary' : 'secondary'} className={`hidden sm:inline-flex ${compact ? 'min-h-10 px-5' : ''}`}>Find a space</Button>
          )}
          <button
            className={`grid size-11 place-items-center rounded-full border lg:hidden ${compact ? 'border-black/10 text-ink' : 'border-white/30 text-white'}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {menuOpen && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          className="mx-auto mt-2 max-w-[1344px] lg:hidden"
        >
          <div className="flex flex-col gap-1 rounded-3xl border border-white/15 bg-brand-dark/95 p-3 shadow-2xl backdrop-blur-xl">
            {items.map((item) => <MobileNavItem key={item.label} item={item} onSelect={() => setMenuOpen(false)} />)}
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

function DesktopNavItem({ item, compact }) {
  const Icon = item.icon
  const className = `inline-flex items-center gap-2 text-sm font-semibold transition ${item.active ? 'text-brand' : compact ? 'text-ink/70 hover:text-brand' : 'text-white/85 hover:text-white'}`
  const content = <>{Icon && <Icon size={15} />}{item.label}{item.active && <span className="size-1.5 rounded-full bg-orange" />}</>
  return item.to ? <Link to={item.to} className={className}>{content}</Link> : <a href={item.href} className={className}>{content}</a>
}

function MobileNavItem({ item, onSelect }) {
  const Icon = item.icon
  const className = `flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${item.active ? 'bg-white/10 text-orange' : 'text-white/85 hover:bg-white/10 hover:text-white'}`
  const content = <>{Icon && <Icon size={16} />}{item.label}</>
  return item.to ? <Link to={item.to} onClick={onSelect} className={className}>{content}</Link> : <a href={item.href} onClick={onSelect} className={className}>{content}</a>
}
