import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { connectDB } from '@/lib/db'
import { Product } from '@/models/Product'

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { items } = await req.json()
    if (!items?.length) return NextResponse.json({ error: 'No items provided' }, { status: 400 })

    await connectDB()

    // Verify prices server-side — never trust client amounts
    let verifiedTotal = 0
    for (const item of items) {
      const product = await Product.findById(item.productId).select('price isActive').lean()
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product "${item.name}" is no longer available` },
          { status: 400 }
        )
      }
      verifiedTotal += product.price * item.quantity
    }

    const shippingCost = verifiedTotal > 1999 ? 0 : 99
    const grandTotal = verifiedTotal + shippingCost

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(grandTotal * 100), // paise
      currency: 'inr',
      metadata: {
        userId: session.user.id,
        userEmail: session.user.email,
      },
    })

    return NextResponse.json({ clientSecret: paymentIntent.client_secret })
  } catch (err) {
    console.error('create-intent error:', err)
    return NextResponse.json({ error: err.message || 'Payment setup failed' }, { status: 500 })
  }
}
