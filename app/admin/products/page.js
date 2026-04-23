import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'
import Link from 'next/link'
import AdminProductList from './AdminProductList'

async function getAllProducts() {
  await connectDB()
  return Product.find().sort('-createdAt').lean()
}

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') redirect('/')

  const products = await getAllProducts()
  const productsJson = JSON.parse(JSON.stringify(products))

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-1">Inventory</p>
          <h1 className="font-display text-4xl text-white">PRODUCTS</h1>
        </div>
        <Link href="/admin/products/new" className="btn-ravage btn-primary px-6 py-3 text-xs">
          + Add Product
        </Link>
      </div>

      <AdminProductList products={productsJson} />
    </div>
  )
}
