import { Instagram, Linkedin } from 'lucide-react'
import Logo from '../ui/Logo'

export default function Footer({ page = 'landing' }) {
  const landingPrefix = page === 'parking' ? '/' : ''

  return (
    <footer className="bg-brand-dark py-12 text-white">
      <div className="page-shell grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">Unused space, put to better use. Discover places that fit the way your day moves.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4 text-sm font-semibold text-white/75">
          <a href={`${landingPrefix}#spaces`} className="hover:text-white">Explore</a>
          <a href={`${landingPrefix}#how-it-works`} className="hover:text-white">How it works</a>
          <a href={`${landingPrefix}#list-your-space`} className="hover:text-white">For hosts</a>
          <a href="#" aria-label="SpotNow on Instagram" className="hover:text-white"><Instagram size={19} /></a>
          <a href="#" aria-label="SpotNow on LinkedIn" className="hover:text-white"><Linkedin size={19} /></a>
        </div>
      </div>
      <div className="page-shell mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} SpotNow. All rights reserved.</p>
        <p>Find. Book. Use.</p>
      </div>
    </footer>
  )
}
