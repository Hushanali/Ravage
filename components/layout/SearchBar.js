'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Search, X, Loader2 } from 'lucide-react'

export default function SearchBar({ onClose }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const inputRef = useRef(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (!query.trim() || query.length < 2) { setResults([]); return }
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query)}&limit=6`)
        const data = await res.json()
        setResults(data.products || [])
      } catch { setResults([]) }
      finally { setLoading(false) }
    }, 350)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query)}`)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4" onClick={onClose}>
      <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Search Input */}
        <form onSubmit={handleSubmit} className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search RAVAGE..."
            className="w-full bg-ravage-surface border border-ravage-border text-white placeholder-zinc-500 pl-12 pr-12 py-4 font-condensed text-lg tracking-wider outline-none focus:border-ravage-red"
          />
          <button type="button" onClick={onClose} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
            <X size={20} />
          </button>
        </form>

        {/* Results */}
        {(loading || results.length > 0 || (query.length >= 2 && !loading)) && (
          <div className="bg-ravage-surface border border-t-0 border-ravage-border">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={20} className="animate-spin text-ravage-red" />
              </div>
            )}
            {!loading && results.length === 0 && query.length >= 2 && (
              <div className="py-8 text-center text-zinc-500 font-condensed tracking-wider">
                No results for &quot;{query}&quot;
              </div>
            )}
            {!loading && results.map((product) => (
              <button
                key={product._id}
                onClick={() => { router.push(`/products/${product.slug}`); onClose() }}
                className="w-full flex items-center gap-4 px-4 py-3 hover:bg-ravage-surface-2 border-b border-ravage-border/50 last:border-0 transition-colors text-left"
              >
                <div className="relative w-12 h-12 bg-ravage-surface-2 flex-shrink-0">
                  {product.images?.[0] && (
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-condensed font-semibold text-white tracking-wide truncate">{product.name}</p>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">{product.category}</p>
                </div>
                <p className="text-ravage-red font-bold font-condensed text-lg">₹{product.price.toLocaleString()}</p>
              </button>
            ))}
            {!loading && results.length > 0 && (
              <button
                onClick={handleSubmit}
                className="w-full py-3 text-center font-condensed text-sm tracking-widest uppercase text-zinc-400 hover:text-white hover:bg-ravage-surface-2 transition-colors"
              >
                View all results for &quot;{query}&quot;
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
