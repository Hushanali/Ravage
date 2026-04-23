import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'

// GET /api/products — public
export async function GET(req) {
  try {
    await connectDB()
    const { searchParams } = new URL(req.url)

    const filter = { isActive: true }
    const category  = searchParams.get('category')
    const q         = searchParams.get('q')
    const featured  = searchParams.get('featured')
    const minPrice  = searchParams.get('minPrice')
    const maxPrice  = searchParams.get('maxPrice')
    const sort      = searchParams.get('sort') || '-createdAt'
    const page      = parseInt(searchParams.get('page') || '1', 10)
    const limit     = parseInt(searchParams.get('limit') || '12', 10)

    if (category)  filter.category = category
    if (featured)  filter.featured = true
    if (q)         filter.$text    = { $search: q }
    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = Number(minPrice)
      if (maxPrice) filter.price.$lte = Number(maxPrice)
    }

    const skip = (page - 1) * limit
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ])

    return NextResponse.json({ products, total, pages: Math.ceil(total / limit), page })
  } catch (err) {
    console.error('GET /api/products error:', err)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

// POST /api/products — admin only
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await connectDB()
    const body = await req.json()

    // Auto-generate slug if not provided
    if (!body.slug && body.name) {
      body.slug = body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
    }

    const product = await Product.create(body)
    return NextResponse.json(product, { status: 201 })
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'A product with this slug already exists' }, { status: 409 })
    }
    console.error('POST /api/products error:', err)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
