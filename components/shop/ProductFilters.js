'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const categories = [
  { label: 'All', value: '' },
  { label: 'T-Shirts', value: 'tshirt' },
  { label: 'Shorts', value: 'shorts' },
  { label: 'Hoodies', value: 'hoodie' },
  { label: 'Rash Guards', value: 'rashguard' },
  { label: 'Accessories', value: 'accessories' },
]

const priceRanges = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹999', min: '', max: '999' },
  { label: '₹999 – ₹1,999', min: '999', max: '1999' },
  { label: '₹1,999 – ₹2,999', min: '1999', max: '2999' },
  { label: 'Above ₹2,999', min: '2999', max: '' },
]

function Section({ title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-ravage-border pb-5 mb-5">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full mb-4"
      >
        <span className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-400">{title}</span>
        <ChevronDown size={14} className={`text-zinc-600 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && children}
    </div>
  )
}

export default function ProductFilters({ currentParams }) {
  const router = useRouter()

  const update = (key, value) => {
    const params = new URLSearchParams(currentParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    if (key === 'minPrice' || key === 'maxPrice') {
      // handled below
    }
    router.push(`/products?${params.toString()}`)
  }

  const setPrice = (min, max) => {
    const params = new URLSearchParams(currentParams)
    if (min) params.set('minPrice', min); else params.delete('minPrice')
    if (max) params.set('maxPrice', max); else params.delete('maxPrice')
    params.delete('page')
    router.push(`/products?${params.toString()}`)
  }

  const clearAll = () => router.push('/products')

  const hasFilters = currentParams.category || currentParams.minPrice || currentParams.maxPrice || currentParams.featured

  return (
    <div className="sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-condensed font-bold text-sm tracking-widest uppercase text-white">Filters</h3>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-ravage-red hover:text-red-400 font-condensed tracking-wider uppercase">
            Clear All
          </button>
        )}
      </div>

      <Section title="Category">
        <div className="space-y-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => update('category', cat.value)}
              className={`w-full text-left px-3 py-2 font-condensed text-sm tracking-wide transition-all
                ${currentParams.category === cat.value || (!currentParams.category && cat.value === '')
                  ? 'text-white bg-ravage-surface-2 border-l-2 border-ravage-red pl-4'
                  : 'text-zinc-400 hover:text-white hover:pl-4'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Price Range">
        <div className="space-y-2">
          {priceRanges.map((range) => {
            const active =
              currentParams.minPrice === range.min && currentParams.maxPrice === range.max
            return (
              <button
                key={range.label}
                onClick={() => setPrice(range.min, range.max)}
                className={`w-full text-left px-3 py-2 font-condensed text-sm tracking-wide transition-all
                  ${active
                    ? 'text-white bg-ravage-surface-2 border-l-2 border-ravage-red pl-4'
                    : 'text-zinc-400 hover:text-white hover:pl-4'
                  }`}
              >
                {range.label}
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Collection">
        <button
          onClick={() => update('featured', currentParams.featured ? '' : 'true')}
          className={`flex items-center gap-3 px-3 py-2 font-condensed text-sm tracking-wide transition-all w-full text-left
            ${currentParams.featured ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
        >
          <span className={`w-4 h-4 border flex items-center justify-center flex-shrink-0
            ${currentParams.featured ? 'bg-ravage-red border-ravage-red' : 'border-zinc-600'}`}>
            {currentParams.featured && <span className="text-white text-xs">✓</span>}
          </span>
          Featured Only
        </button>
      </Section>
    </div>
  )
}
