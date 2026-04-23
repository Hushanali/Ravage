'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const [hovered, setHovered] = useState(false)
  const [adding, setAdding] = useState(false)
  const { addItem, openCart } = useCartStore()
  const { toggle, isWishlisted } = useWishlistStore()
  const wishlisted = isWishlisted(product._id)

  const inStockSizes = product.sizes?.filter((s) => s.stock > 0) || []
  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    if (inStockSizes.length === 0) return
    setAdding(true)
    const firstSize = inStockSizes[0].size
    addItem({
      productId: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      size: firstSize,
      price: product.price,
      quantity: 1,
    })
    toast.success(`Added to cart — ${firstSize}`)
    setTimeout(() => { setAdding(false); openCart() }, 400)
  }

  return (
    <div
      className="group relative bg-ravage-surface border border-ravage-border hover:border-ravage-red transition-all duration-300 overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-[3/4] overflow-hidden bg-ravage-surface-2">
        {product.images?.[0] ? (
          <Image
            src={hovered && product.images?.[1] ? product.images[1] : product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={40} className="text-zinc-700" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.featured && (
            <span className="bg-ravage-red text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 font-condensed">
              Featured
            </span>
          )}
          {discount && (
            <span className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-2 py-1 font-condensed">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); toggle(product._id) }}
          className={`absolute top-3 right-3 p-2 backdrop-blur-sm transition-all ${
            wishlisted ? 'bg-ravage-red text-white' : 'bg-black/60 text-zinc-400 hover:text-white'
          }`}
          aria-label="Wishlist"
        >
          <Heart size={16} className={wishlisted ? 'fill-white' : ''} />
        </button>

        {/* Quick Add */}
        <button
          onClick={handleQuickAdd}
          disabled={inStockSizes.length === 0 || adding}
          className={`absolute bottom-0 left-0 right-0 py-3 font-condensed font-bold text-xs tracking-widest uppercase
            transition-all duration-300 ${
              hovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
            } ${
              inStockSizes.length === 0
                ? 'bg-zinc-700 text-zinc-500 cursor-not-allowed'
                : 'bg-ravage-red text-white hover:bg-ravage-red-dark'
            }`}
        >
          {inStockSizes.length === 0 ? 'Sold Out' : adding ? 'Adding...' : 'Quick Add'}
        </button>
      </Link>

      {/* Info */}
      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-condensed font-bold text-sm tracking-wide uppercase text-white group-hover:text-ravage-red transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.ratings?.count > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={11} className="fill-ravage-red text-ravage-red" />
            <span className="text-xs text-zinc-400">
              {product.ratings.average} ({product.ratings.count})
            </span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-condensed font-bold text-lg text-ravage-red">
            ₹{product.price.toLocaleString()}
          </span>
          {product.comparePrice && (
            <span className="font-condensed text-sm text-zinc-600 line-through">
              ₹{product.comparePrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Sizes */}
        {inStockSizes.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {inStockSizes.slice(0, 5).map((s) => (
              <span key={s.size} className="text-[10px] text-zinc-500 border border-zinc-700 px-1.5 py-0.5 font-condensed">
                {s.size}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
