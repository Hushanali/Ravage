import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'
import { sendOrderConfirmation } from '@/lib/email'

// Stripe requires the raw body for signature verification
export const dynamic = 'force-dynamic'

export async function POST(req) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature error:', err.message)
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  await connectDB()

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const intent = event.data.object
      await Order.findOneAndUpdate(
        { paymentIntentId: intent.id },
        { paymentStatus: 'paid', status: 'processing' }
      )
      // Send confirmation email
      const order = await Order.findOne({ paymentIntentId: intent.id })
        .populate('user', 'name email')
      if (order) {
        await sendOrderConfirmation(order).catch(console.error)
      }
      break
    }

    case 'payment_intent.payment_failed': {
      const intent = event.data.object
      await Order.findOneAndUpdate(
        { paymentIntentId: intent.id },
        { paymentStatus: 'failed', status: 'cancelled' }
      )
      break
    }

    case 'charge.refunded': {
      const charge = event.data.object
      await Order.findOneAndUpdate(
        { paymentIntentId: charge.payment_intent },
        { paymentStatus: 'refunded', status: 'cancelled' }
      )
      break
    }

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }

  return NextResponse.json({ received: true })
}
