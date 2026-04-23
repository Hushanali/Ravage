import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'

// GET /api/orders/:id
export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const order = await Order.findById(params.id).populate('user', 'name email').lean()
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    // Only owner or admin can view
    const isOwner = order.user._id.toString() === session.user.id
    if (!isOwner && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(order)
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}

// PATCH /api/orders/:id — admin update status/tracking
export async function PATCH(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await connectDB()
    const { status, trackingNumber } = await req.json()
    const update = {}
    if (status) update.status = status
    if (trackingNumber) update.trackingNumber = trackingNumber

    const order = await Order.findByIdAndUpdate(params.id, update, { new: true })
      .populate('user', 'name email')
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    return NextResponse.json(order)
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
