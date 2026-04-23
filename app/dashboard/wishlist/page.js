'use client'
import { useWishlistStore } from '@/store/wishlistStore'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import ProductCard from '@/components/shop/ProductCard'
import { Heart } from 'lucide-react'

export default function WishlistPage() {
  const { items } = useWishlistStore()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (items.length === 0) { setLoading(false); return }
      try {
        // Fetch each wishlisted product
        const results = await Promise.all(
          items.map((id) =>
            fetch(`/api/products/${id}`).then((r) => r.ok ? r.json() : null)
          )
        )
        setProducts(results.filter(Boolean))
      } catch { /* silent */ }
      finally { setLoading(false) }
    }
    fetchWishlistProducts()
  }, [items])

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Account</p>
          <h1 className="font-display text-5xl text-white">WISHLIST</h1>
        </div>

        {/* Nav tabs */}
        <div className="flex gap-1 mb-8 border-b border-ravage-border">
          {[
            { label: 'Orders', href: '/dashboard' },
            { label: 'Profile', href: '/dashboard/profile' },
            { label: 'Wishlist', href: '/dashboard/wishlist' },
          ].map((tab, i) => (
            <Link key={tab.label} href={tab.href}
              className={`px-5 py-3 font-condensed font-bold text-xs tracking-widest uppercase transition-all
                ${i === 2 ? 'text-white border-b-2 border-ravage-red' : 'text-zinc-500 hover:text-zinc-300'}`}>
              {tab.label}
            </Link>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] skeleton" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 border border-ravage-border">
            <Heart size={40} className="text-zinc-700 mx-auto mb-4" />
            <p className="font-display text-3xl text-zinc-700 mb-2">WISHLIST IS EMPTY</p>
            <p className="text-zinc-600 text-sm mb-6">Save items you love and come back later.</p>
            <Link href="/products" className="btn-ravage btn-primary px-8 py-3 text-sm">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
