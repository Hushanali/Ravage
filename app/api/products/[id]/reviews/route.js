import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'

// POST /api/products/:id/reviews
export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Login required' }, { status: 401 })

    const { rating, comment } = await req.json()
    if (!rating || !comment) {
      return NextResponse.json({ error: 'Rating and comment are required' }, { status: 400 })
    }

    await connectDB()
    const product = await Product.findById(params.id)
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    // Prevent duplicate reviews
    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === session.user.id
    )
    if (alreadyReviewed) {
      return NextResponse.json({ error: 'You have already reviewed this product' }, { status: 400 })
    }

    product.reviews.push({
      user: session.user.id,
      name: session.user.name,
      rating: Number(rating),
      comment,
    })

    product.calculateRatings()
    await product.save()

    return NextResponse.json({ message: 'Review added', ratings: product.ratings }, { status: 201 })
  } catch (err) {
    console.error('POST /reviews error:', err)
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
