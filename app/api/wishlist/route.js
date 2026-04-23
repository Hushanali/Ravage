import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'

// GET /api/wishlist
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const user = await User.findById(session.user.id)
      .populate('wishlist', 'name slug price images ratings')
      .lean()

    return NextResponse.json({ wishlist: user?.wishlist || [] })
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 })
  }
}

// POST /api/wishlist — toggle product in wishlist
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { productId } = await req.json()
    if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })

    await connectDB()
    const user = await User.findById(session.user.id)
    const idx  = user.wishlist.indexOf(productId)

    let action
    if (idx > -1) {
      user.wishlist.splice(idx, 1)
      action = 'removed'
    } else {
      user.wishlist.push(productId)
      action = 'added'
    }

    await user.save()
    return NextResponse.json({ action, wishlist: user.wishlist })
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 })
  }
}
