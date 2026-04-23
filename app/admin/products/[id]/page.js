import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'
import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/ProductForm'

async function getProduct(id) {
  await connectDB()
  return Product.findById(id).lean()
}

export default async function EditProductPage({ params }) {
  const product = await getProduct(params.id)
  if (!product) notFound()
  const productJson = JSON.parse(JSON.stringify(product))

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-1">Admin</p>
        <h1 className="font-display text-4xl text-white">EDIT PRODUCT</h1>
        <p className="text-zinc-500 text-sm mt-1">{product.name}</p>
      </div>
      <ProductForm product={productJson} />
    </div>
  )
}
