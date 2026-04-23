'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, getTotal } = useCartStore()
  const total = getTotal()

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-[80] w-full max-w-md bg-ravage-black border-l border-ravage-border flex flex-col animate-slide-in-right">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-ravage-border">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} className="text-ravage-red" />
            <h2 className="font-display text-2xl tracking-widest">YOUR CART</h2>
            {items.length > 0 && (
              <span className="bg-ravage-red text-white text-xs font-bold px-2 py-0.5">
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 text-zinc-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
              <ShoppingBag size={48} className="text-zinc-700" />
              <p className="font-display text-2xl tracking-widest text-zinc-500">CART IS EMPTY</p>
              <p className="text-zinc-600 text-sm">Gear up and dominate the competition.</p>
              <button
                onClick={closeCart}
                className="btn-ravage btn-primary px-8 py-3 text-sm mt-2"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-ravage-border">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="flex gap-4 p-5">
                  {/* Image */}
                  <div className="relative w-20 h-24 bg-ravage-surface flex-shrink-0">
                    {item.image && (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-condensed font-semibold text-white tracking-wide text-sm uppercase truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-zinc-500 uppercase tracking-wider mt-0.5">
                      Size: {item.size}
                    </p>
                    <p className="text-ravage-red font-bold font-condensed text-lg mt-1">
                      ₹{item.price.toLocaleString()}
                    </p>

                    {/* Qty controls */}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-ravage-border">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-ravage-surface transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-ravage-surface transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId, item.size)}
                        className="p-1.5 text-zinc-600 hover:text-ravage-red transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-ravage-border p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-condensed text-sm tracking-widest uppercase text-zinc-400">Subtotal</span>
              <span className="font-condensed font-bold text-xl text-white">₹{total.toLocaleString()}</span>
            </div>
            <p className="text-xs text-zinc-600">Shipping & taxes calculated at checkout</p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-ravage btn-primary w-full text-center block glow-red-hover"
            >
              Checkout
            </Link>
            <button
              onClick={closeCart}
              className="btn-ravage btn-outline w-full text-xs"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}
