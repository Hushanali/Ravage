'use client'
import { useState } from 'react'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import { ShoppingBag, Heart, Star, ChevronDown, Share2 } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import SizeSelector from '@/components/shop/SizeSelector'
import ReviewCard from '@/components/shop/ReviewCard'
import toast from 'react-hot-toast'

export default function ProductDetailClient({ product }) {
  const { data: session } = useSession()
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [activeTab, setActiveTab] = useState('description')
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  const { addItem, openCart } = useCartStore()
  const { toggle, isWishlisted } = useWishlistStore()
  const wishlisted = isWishlisted(product._id)

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null

  const handleAddToCart = async () => {
    if (!selectedSize) { toast.error('Please select a size'); return }
    setAdding(true)
    addItem({
      productId: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      size: selectedSize,
      price: product.price,
      quantity,
    })
    toast.success('Added to cart!')
    setTimeout(() => { setAdding(false); openCart() }, 400)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!session) { toast.error('Please login to review'); return }
    setSubmittingReview(true)
    try {
      const res = await fetch(`/api/products/${product._id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
      })
      if (res.ok) { toast.success('Review submitted!'); setShowReviewForm(false) }
      else toast.error('Failed to submit review')
    } catch { toast.error('Something went wrong') }
    finally { setSubmittingReview(false) }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20">

        {/* ── Images ── */}
        <div className="space-y-4">
          {/* Main image */}
          <div className="relative aspect-[4/5] bg-ravage-surface overflow-hidden">
            {product.images?.[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-ravage-surface-2">
                <p className="font-display text-4xl text-zinc-700">RAVAGE</p>
              </div>
            )}
            {discount && (
              <div className="absolute top-4 left-4 bg-ravage-red text-white font-condensed font-bold text-sm px-3 py-1 tracking-wider">
                -{discount}%
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-20 h-24 flex-shrink-0 border transition-colors ${
                    selectedImage === i ? 'border-ravage-red' : 'border-ravage-border hover:border-zinc-500'
                  }`}
                >
                  <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Details ── */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">
                  {product.category}
                </p>
                <h1 className="font-display text-4xl md:text-5xl text-white leading-tight">
                  {product.name.toUpperCase()}
                </h1>
              </div>
              <div className="flex gap-2 flex-shrink-0 pt-2">
                <button
                  onClick={() => toggle(product._id)}
                  className={`p-2.5 border transition-all ${
                    wishlisted ? 'border-ravage-red bg-ravage-red text-white' : 'border-ravage-border text-zinc-400 hover:border-white hover:text-white'
                  }`}
                >
                  <Heart size={18} className={wishlisted ? 'fill-white' : ''} />
                </button>
                <button
                  onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copied!') }}
                  className="p-2.5 border border-ravage-border text-zinc-400 hover:border-white hover:text-white transition-all"
                >
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            {/* Rating */}
            {product.ratings?.count > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((n) => (
                    <Star key={n} size={14} className={n <= Math.round(product.ratings.average) ? 'fill-ravage-red text-ravage-red' : 'text-zinc-700'} />
                  ))}
                </div>
                <span className="text-sm text-zinc-400">
                  {product.ratings.average} ({product.ratings.count} reviews)
                </span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl text-ravage-red">
              ₹{product.price.toLocaleString()}
            </span>
            {product.comparePrice && (
              <span className="font-condensed text-xl text-zinc-600 line-through">
                ₹{product.comparePrice.toLocaleString()}
              </span>
            )}
            {discount && (
              <span className="font-condensed text-sm text-green-500 font-bold">
                Save {discount}%
              </span>
            )}
          </div>

          <div className="w-16 h-px bg-ravage-red" />

          {/* Size selector */}
          <SizeSelector
            sizes={product.sizes}
            selected={selectedSize}
            onChange={setSelectedSize}
          />

          {/* Quantity */}
          <div>
            <p className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-400 mb-3">
              Quantity
            </p>
            <div className="flex items-center border border-ravage-border w-fit">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-11 h-11 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-ravage-surface transition-colors text-lg"
              >
                −
              </button>
              <span className="w-12 text-center font-condensed font-bold text-lg">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-11 h-11 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-ravage-surface transition-colors text-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="btn-ravage btn-primary flex-1 py-4 text-sm gap-2 glow-red-hover disabled:opacity-60"
            >
              <ShoppingBag size={18} />
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>

          {/* Short desc */}
          {product.shortDescription && (
            <p className="text-zinc-400 text-sm leading-relaxed border-t border-ravage-border pt-4">
              {product.shortDescription}
            </p>
          )}

          {/* Material info */}
          {product.material && (
            <div className="bg-ravage-surface border border-ravage-border p-4 text-sm">
              <span className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500">Material: </span>
              <span className="text-zinc-300">{product.material}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Tabs: Description / Reviews ── */}
      <div className="mt-16 border-t border-ravage-border">
        <div className="flex gap-0 border-b border-ravage-border">
          {['description', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 font-condensed font-bold text-sm tracking-widest uppercase transition-all
                ${activeTab === tab
                  ? 'text-white border-b-2 border-ravage-red'
                  : 'text-zinc-500 hover:text-zinc-300'
                }`}
            >
              {tab === 'reviews' ? `Reviews (${product.reviews?.length || 0})` : tab}
            </button>
          ))}
        </div>

        <div className="py-8">
          {activeTab === 'description' && (
            <div className="max-w-2xl">
              <p className="text-zinc-300 leading-relaxed whitespace-pre-line">{product.description}</p>
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {product.tags.map((tag) => (
                    <span key={tag} className="bg-ravage-surface border border-ravage-border text-xs text-zinc-500 px-3 py-1 font-condensed tracking-wider uppercase">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="max-w-2xl space-y-4">
              {/* Submit review button */}
              {session && (
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="btn-ravage btn-outline text-xs px-5 py-3 mb-4"
                >
                  Write a Review
                </button>
              )}

              {/* Review form */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="bg-ravage-surface border border-ravage-border p-6 space-y-4">
                  <div>
                    <label className="font-condensed text-xs tracking-widest uppercase text-zinc-400 block mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map((n) => (
                        <button type="button" key={n} onClick={() => setReviewData({ ...reviewData, rating: n })}>
                          <Star size={24} className={n <= reviewData.rating ? 'fill-ravage-red text-ravage-red' : 'text-zinc-700 hover:text-zinc-500'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-condensed text-xs tracking-widest uppercase text-zinc-400 block mb-2">Comment</label>
                    <textarea
                      required
                      rows={4}
                      value={reviewData.comment}
                      onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                      className="input-ravage resize-none"
                      placeholder="Share your experience with this product..."
                    />
                  </div>
                  <button type="submit" disabled={submittingReview} className="btn-ravage btn-primary text-xs px-6 py-3">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Review list */}
              {product.reviews?.length === 0 ? (
                <p className="text-zinc-600 font-condensed tracking-wider">No reviews yet. Be the first!</p>
              ) : (
                product.reviews?.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
