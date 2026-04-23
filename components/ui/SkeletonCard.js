export default function SkeletonCard() {
  return (
    <div className="bg-ravage-surface border border-ravage-border overflow-hidden">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-5 w-1/3 rounded" />
        <div className="flex gap-1 mt-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-5 w-8 rounded" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {[...Array(count)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
