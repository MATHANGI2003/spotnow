import FinalCta from '../components/landing/FinalCta'
import Hero from '../components/landing/Hero'
import HostCta from '../components/landing/HostCta'
import HowItWorks from '../components/landing/HowItWorks'
import InteractiveCategories from '../components/landing/InteractiveCategories'
import IntroStory from '../components/landing/IntroStory'
import ScrollStory from '../components/landing/ScrollStory'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main>
        <Hero />
        <IntroStory />
        <ScrollStory />
        <InteractiveCategories />
        <HowItWorks />
        <HostCta />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
