import { Suspense } from 'react'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'
import ProductCard from '@/components/shop/ProductCard'
import ProductFilters from '@/components/shop/ProductFilters'
import SortSelector from '@/components/shop/SortSelector'
import { SkeletonGrid } from '@/components/ui/SkeletonCard'

export const metadata = { title: 'Shop All Products' }

async function getProducts({ category, q, featured, sort = '-createdAt', page = 1, minPrice, maxPrice }) {
  await connectDB()
  const filter = { isActive: true }
  if (category) filter.category = category
  if (featured) filter.featured = true
  if (q) filter.$text = { $search: q }
  if (minPrice || maxPrice) {
    filter.price = {}
    if (minPrice) filter.price.$gte = Number(minPrice)
    if (maxPrice) filter.price.$lte = Number(maxPrice)
  }
  const limit = 12
  const skip = (Number(page) - 1) * limit
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ])
  return { products, total, pages: Math.ceil(total / limit) }
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams
  const { products, total, pages } = await getProducts(params)
  const currentPage = Number(params.page) || 1

  const title = params.category
    ? params.category.charAt(0).toUpperCase() + params.category.slice(1) + 's'
    : params.q
      ? `Results for "${params.q}"`
      : params.featured
        ? 'Featured'
        : 'All Products'

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8 pt-6">
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Shop</p>
          <div className="flex items-end justify-between">
            <h1 className="font-display text-5xl md:text-6xl text-white">{title}</h1>
            <p className="text-zinc-500 text-sm hidden sm:block">{total} products</p>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar filters */}
          <aside className="w-64 flex-shrink-0 hidden lg:block">
            <ProductFilters currentParams={params} />
          </aside>

          {/* Grid */}
          <div className="flex-1 min-w-0">
            {/* Sort + mobile filter bar */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-ravage-border">
              <p className="text-sm text-zinc-500 lg:hidden">{total} products</p>
              <div className="flex items-center gap-3 ml-auto">
                <label className="text-xs text-zinc-500 uppercase tracking-wider font-condensed">Sort</label>
                <SortSelector current={params.sort} />
              </div>
            </div>

            <Suspense fallback={<SkeletonGrid />}>
              {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <p className="font-display text-4xl text-zinc-700 mb-4">NO PRODUCTS FOUND</p>
                  <p className="text-zinc-600 text-sm">Try adjusting your filters.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                    {products.map((product) => (
                      <ProductCard key={product._id.toString()} product={JSON.parse(JSON.stringify(product))} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pages > 1 && (
                    <div className="flex justify-center gap-2 mt-12">
                      {[...Array(pages)].map((_, i) => {
                        const p = i + 1
                        const href = new URLSearchParams({ ...params, page: p }).toString()
                        return (
                          <a
                            key={p}
                            href={`/products?${href}`}
                            className={`w-10 h-10 flex items-center justify-center font-condensed font-bold text-sm border transition-all
                              ${p === currentPage
                                ? 'bg-ravage-red border-ravage-red text-white'
                                : 'border-ravage-border text-zinc-400 hover:border-white hover:text-white'
                              }`}
                          >
                            {p}
                          </a>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}