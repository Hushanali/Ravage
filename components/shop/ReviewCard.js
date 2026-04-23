import { Star } from 'lucide-react'

function Stars({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={14}
          className={n <= rating ? 'fill-ravage-red text-ravage-red' : 'text-zinc-700'}
        />
      ))}
    </div>
  )
}

export default function ReviewCard({ review }) {
  const date = new Date(review.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="border border-ravage-border p-5 bg-ravage-surface">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-ravage-red flex items-center justify-center font-display text-lg tracking-wider text-white">
            {review.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-condensed font-semibold text-white tracking-wide text-sm">{review.name}</p>
            <p className="text-xs text-zinc-600">{date}</p>
          </div>
        </div>
        <Stars rating={review.rating} />
      </div>
      <p className="text-zinc-300 text-sm leading-relaxed">{review.comment}</p>
    </div>
  )
}
