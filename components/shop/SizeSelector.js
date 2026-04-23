'use client'

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']

export default function SizeSelector({ sizes = [], selected, onChange }) {
  const sorted = [...sizes].sort(
    (a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-400">
          Select Size
        </span>
        <button className="text-xs text-zinc-500 hover:text-ravage-red underline transition-colors">
          Size Guide
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {sorted.map(({ size, stock }) => {
          const isOut = stock === 0
          const isSelected = selected === size
          return (
            <button
              key={size}
              onClick={() => !isOut && onChange(size)}
              disabled={isOut}
              className={`relative min-w-[48px] h-11 px-3 font-condensed font-bold text-sm tracking-widest uppercase border transition-all
                ${isSelected
                  ? 'bg-ravage-red border-ravage-red text-white'
                  : isOut
                    ? 'border-zinc-800 text-zinc-700 cursor-not-allowed'
                    : 'border-ravage-border text-zinc-300 hover:border-white hover:text-white'
                }`}
            >
              {size}
              {isOut && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="absolute w-full h-px bg-zinc-700 rotate-45" />
                </span>
              )}
            </button>
          )
        })}
      </div>
      {selected && (
        <p className="mt-2 text-xs text-zinc-500">
          {sizes.find((s) => s.size === selected)?.stock} left in stock
        </p>
      )}
    </div>
  )
}
