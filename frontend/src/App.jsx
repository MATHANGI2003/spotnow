import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'

const ParkingDiscoveryPage = lazy(() => import('./pages/ParkingDiscoveryPage'))
const ParkingBookingPage = lazy(() => import('./pages/ParkingBookingPage'))
const ParkingDetailsPage = lazy(() => import('./pages/ParkingDetailsPage'))
const ParkingConfirmationPage = lazy(() => import('./pages/ParkingConfirmationPage'))
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'))

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/parking" element={<LazyRoute><ParkingDiscoveryPage /></LazyRoute>} />
      <Route path="/parking/booking" element={<LazyRoute><ParkingBookingPage /></LazyRoute>} />
      <Route path="/parking/confirmation" element={<LazyRoute><ParkingConfirmationPage /></LazyRoute>} />
      <Route path="/parking/:id" element={<LazyRoute><ParkingDetailsPage /></LazyRoute>} />
      <Route path="/my-bookings" element={<LazyRoute><MyBookingsPage /></LazyRoute>} />
    </Routes>
  )
}

function LazyRoute({ children }) {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center bg-cream text-sm font-extrabold text-brand">Loading SpotNow…</div>}>{children}</Suspense>
}

export default App
