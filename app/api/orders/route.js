import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'
import { Product } from '@/models/Product'

// GET /api/orders — user's own orders (or all if admin)
export async function GET(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const { searchParams } = new URL(req.url)

    let filter = {}
    if (session.user.role === 'admin') {
      // Admin can filter by status
      const status = searchParams.get('status')
      if (status) filter.status = status
    } else {
      // Regular user sees only their orders
      filter.user = session.user.id
    }

    const page  = parseInt(searchParams.get('page')  || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '10', 10)
    const skip  = (page - 1) * limit

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort('-createdAt')
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email')
        .lean(),
      Order.countDocuments(filter),
    ])

    return NextResponse.json({ orders, total, pages: Math.ceil(total / limit) })
  } catch (err) {
    console.error('GET /api/orders error:', err)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

// POST /api/orders — create order after payment
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const { items, shippingAddress, paymentIntentId, subtotal, total } = await req.json()

    if (!items?.length || !shippingAddress || !paymentIntentId) {
      return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 })
    }

    // Deduct stock for each item
    for (const item of items) {
      await Product.findOneAndUpdate(
        { _id: item.productId, 'sizes.size': item.size },
        { $inc: { 'sizes.$.stock': -item.quantity } }
      )
    }

    const shippingCost = subtotal > 1999 ? 0 : 99

    const order = await Order.create({
      user: session.user.id,
      items: items.map((i) => ({
        product: i.productId,
        name: i.name,
        image: i.image,
        size: i.size,
        quantity: i.quantity,
        price: i.price,
      })),
      shippingAddress,
      paymentIntentId,
      paymentStatus: 'paid',
      status: 'processing',
      subtotal,
      shippingCost,
      total: total + shippingCost,
    })

    return NextResponse.json(order, { status: 201 })
  } catch (err) {
    console.error('POST /api/orders error:', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
