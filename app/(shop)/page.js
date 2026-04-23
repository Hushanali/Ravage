import Link from 'next/link'
import Image from 'next/image'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'
import ProductCard from '@/components/shop/ProductCard'
import { ChevronRight, Zap, Shield, Award, Truck } from 'lucide-react'

async function getFeaturedProducts() {
  await connectDB()
  return Product.find({ featured: true, isActive: true }).limit(8).lean()
}

async function getNewArrivals() {
  await connectDB()
  return Product.find({ isActive: true }).sort('-createdAt').limit(4).lean()
}

const categories = [
  { name: 'T-Shirts', slug: 'tshirt', description: 'Dominate in style', emoji: '👕' },
  { name: 'Shorts', slug: 'shorts', description: 'Freedom of movement', emoji: '🥋' },
  { name: 'Hoodies', slug: 'hoodie', description: 'Train hard, stay warm', emoji: '🧥' },
  { name: 'Rash Guards', slug: 'rashguard', description: 'Compression built for combat', emoji: '💪' },
]

const features = [
  { icon: Zap, title: 'Performance Fabric', desc: 'Engineered for max mobility and breathability' },
  { icon: Shield, title: 'Fighter Tested', desc: 'Worn and approved by pro MMA athletes' },
  { icon: Award, title: 'Premium Quality', desc: 'Built to outlast the toughest training sessions' },
  { icon: Truck, title: 'Fast Shipping', desc: 'Pan-India delivery in 3–5 business days' },
]

export default async function HomePage() {
  const [featured, newArrivals] = await Promise.all([getFeaturedProducts(), getNewArrivals()])

  return (
    <div className="min-h-screen">

      {/* ─── HERO ─────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center bg-grid overflow-hidden">
        {/* Red accent line */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-ravage-red" />

        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-ravage-black via-ravage-black/90 to-transparent" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-3/4 bg-ravage-red/5 blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12 grid md:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div className="animate-fade-up">
            <p className="font-condensed font-bold text-sm tracking-[6px] uppercase text-ravage-red mb-4">
              MMA Performance Wear
            </p>
            <h1 className="font-display text-7xl sm:text-8xl md:text-9xl text-white leading-none mb-6">
              BUILT TO
              <span className="block text-ravage-red">RAVAGE</span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed max-w-md mb-8">
              Premium fight-wear engineered for warriors. Train harder. Hit heavier. Look devastating.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products" className="btn-ravage btn-primary px-8 py-4 glow-red-hover">
                Shop the Collection
              </Link>
              <Link href="/products?featured=true" className="btn-ravage btn-outline px-8 py-4">
                View Featured
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-ravage-border">
              {[
                { value: '10K+', label: 'Fighters Equipped' },
                { value: '50+', label: 'Products' },
                { value: '4.9★', label: 'Avg Rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl text-ravage-red">{stat.value}</p>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero image placeholder */}
          <div className="relative hidden md:block">
            <div className="relative aspect-[3/4] max-w-sm mx-auto bg-ravage-surface border border-ravage-border overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-ravage-black/60 to-transparent z-10" />
              {/* Replace src with actual hero image */}
              <div className="w-full h-full flex items-center justify-center bg-ravage-surface-2">
                <p className="font-display text-5xl text-zinc-700 tracking-widest">RAVAGE</p>
              </div>
              {/* Price tag */}
              <div className="absolute bottom-6 left-6 right-6 z-20 bg-ravage-black/90 border border-ravage-border p-4 backdrop-blur-sm">
                <p className="font-condensed text-xs tracking-widest uppercase text-zinc-500">Featured</p>
                <p className="font-condensed font-bold text-white text-lg">Combat Series Tee</p>
                <p className="font-display text-2xl text-ravage-red">₹1,299</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <div className="w-px h-12 bg-gradient-to-b from-ravage-red to-transparent" />
        </div>
      </section>

      {/* ─── FEATURES ──────────────────────────────────── */}
      <section className="border-y border-ravage-border bg-ravage-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="p-2 border border-ravage-border bg-ravage-black flex-shrink-0">
                  <Icon size={20} className="text-ravage-red" />
                </div>
                <div>
                  <p className="font-condensed font-bold text-white tracking-wide text-sm uppercase">{title}</p>
                  <p className="text-zinc-500 text-xs mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Browse By</p>
            <h2 className="font-display text-5xl text-white">CATEGORIES</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group relative bg-ravage-surface border border-ravage-border p-8 hover:border-ravage-red transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-ravage-red/0 group-hover:bg-ravage-red/5 transition-colors" />
              <span className="text-4xl mb-4 block">{cat.emoji}</span>
              <p className="font-display text-2xl text-white tracking-wider group-hover:text-ravage-red transition-colors">
                {cat.name}
              </p>
              <p className="text-zinc-500 text-sm mt-1">{cat.description}</p>
              <ChevronRight size={16} className="mt-4 text-zinc-600 group-hover:text-ravage-red transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* ─── FEATURED PRODUCTS ─────────────────────────── */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Hand-Picked</p>
              <h2 className="font-display text-5xl text-white">FEATURED</h2>
            </div>
            <Link href="/products?featured=true" className="btn-ravage btn-outline text-xs px-5 py-3 hidden sm:flex items-center gap-2">
              View All <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ─── BANNER CTA ────────────────────────────────── */}
      <section className="relative py-24 overflow-hidden bg-ravage-red my-12">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-condensed font-bold text-sm tracking-[6px] uppercase text-red-200 mb-4">
            Limited Time
          </p>
          <h2 className="font-display text-6xl sm:text-8xl text-white mb-6">
            TRAIN LIKE A CHAMPION
          </h2>
          <p className="text-red-100 text-lg mb-8 max-w-lg mx-auto">
            Get 15% off your first order. Use code <strong className="text-white">RAVAGE15</strong> at checkout.
          </p>
          <Link href="/products" className="btn-ravage bg-white text-ravage-red font-bold px-10 py-4 hover:bg-zinc-100 inline-block">
            Shop Now
          </Link>
        </div>
      </section>

      {/* ─── NEW ARRIVALS ───────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Just Dropped</p>
              <h2 className="font-display text-5xl text-white">NEW ARRIVALS</h2>
            </div>
            <Link href="/products?sort=-createdAt" className="btn-ravage btn-outline text-xs px-5 py-3 hidden sm:flex items-center gap-2">
              See All <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

    </div>
  )
}
