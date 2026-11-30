import { SearchX } from 'lucide-react'

export default function ParkingEmptyState({ onReset }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-brand/25 bg-white px-6 py-16 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-cream text-brand"><SearchX size={28} /></span>
      <h3 className="mt-6 text-2xl font-extrabold tracking-[-.04em]">No parking spots match yet.</h3>
      <p className="mx-auto mt-3 max-w-md leading-7 text-muted">Try widening the distance, increasing the price range, or removing a facility filter.</p>
      <button onClick={onReset} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-6 text-sm font-extrabold text-white transition hover:bg-brand-dark">Clear all filters</button>
    </div>
  )
}
