import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'
import ProductDetailClient from './ProductDetailClient'
import ProductCard from '@/components/shop/ProductCard'

// ✅ METADATA
export async function generateMetadata({ params }) {
  try {
    const { slug } = await params // ✅ FIX

    await connectDB()

    const product = await Product.findOne({ slug }).lean()

    if (!product) {
      return { title: 'Product Not Found' }
    }

    return {
      title: product.name,
      description:
        product.shortDescription ||
        product.description?.slice(0, 160),
      openGraph: {
        title: product.name,
        description: product.shortDescription,
        images: product.images?.[0]
          ? [product.images[0]]
          : [],
      },
    }
  } catch (error) {
    return { title: 'Error' }
  }
}

// ✅ HELPERS
async function getProduct(slug) {
  await connectDB()
  return Product.findOne({ slug, isActive: true }).lean()
}

async function getRelated(category, excludeId) {
  await connectDB()
  return Product.find({
    category,
    isActive: true,
    _id: { $ne: excludeId },
  })
    .limit(4)
    .lean()
}

// ✅ PAGE
export default async function ProductDetailPage({ params }) {
  const { slug } = await params // ✅ FIX

  const product = await getProduct(slug)

  if (!product) notFound()

  // ✅ Fetch related after product
  const related = await getRelated(product.category, product._id)

  return (
    <div className="min-h-screen pt-20">
      {/* ✅ No need for JSON stringify if using .lean() */}
      <ProductDetailClient product={product} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-ravage-border">
          <div className="mb-8">
            <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">
              You May Also Like
            </p>
            <h2 className="font-display text-4xl text-white">
              RELATED GEAR
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}