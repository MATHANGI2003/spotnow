import { Star } from 'lucide-react'

export default function ParkingReviews({ listing }) {
  return (
    <section className="border-t border-black/[.07] py-12">
      <div className="flex flex-wrap items-center gap-3">
        <Star className="fill-orange text-orange" size={24} />
        <h2 className="text-2xl font-extrabold tracking-[-.04em]">{listing.rating} · {listing.reviewCount} reviews</h2>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {listing.reviews.map((review) => (
          <article key={review.id} className="rounded-[1.5rem] border border-black/[.06] bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-brand text-sm font-extrabold text-white">{review.name.split(' ').map((part) => part[0]).join('')}</span>
              <div><p className="font-extrabold">{review.name}</p><p className="text-xs font-semibold text-muted">{review.date}</p></div>
            </div>
            <div className="mt-5 flex gap-1" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: review.rating }, (_, index) => <Star key={index} size={14} className="fill-orange text-orange" />)}</div>
            <p className="mt-4 text-sm leading-6 text-muted">{review.text}</p>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-muted">Recent driver reviews on SpotNow.</p>
    </section>
  )
}
