import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-grid">
      <div className="relative">
        <p className="font-display text-[180px] sm:text-[240px] text-ravage-surface leading-none select-none">
          404
        </p>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-display text-4xl sm:text-5xl text-white tracking-widest mb-2">PAGE NOT FOUND</p>
          <div className="w-16 h-1 bg-ravage-red mb-6" />
          <p className="text-zinc-500 mb-8">The page you&apos;re looking for doesn&apos;t exist.<br />Maybe it got knocked out.</p>
          <Link href="/" className="btn-ravage btn-primary px-8 py-4 text-sm glow-red-hover">
            Back to Fight
          </Link>
        </div>
      </div>
    </div>
  )
}
