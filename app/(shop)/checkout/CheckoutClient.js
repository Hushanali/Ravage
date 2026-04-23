'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useCartStore } from '@/store/cartStore'
import toast from 'react-hot-toast'
import { Lock, ChevronDown } from 'lucide-react'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

const CARD_STYLE = {
  style: {
    base: {
      color: '#fafafa',
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      '::placeholder': { color: '#71717a' },
    },
    invalid: { color: '#ef4444' },
  },
}

function PaymentForm({ user, address, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const { items, getTotal, clearCart } = useCartStore()
  const [processing, setProcessing] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setProcessing(true)

    try {
      // 1. Create payment intent
      const res = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      const { clientSecret, error: intentError } = await res.json()
      if (intentError) throw new Error(intentError)

      // 2. Confirm card payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: user.name, email: user.email },
        },
      })
      if (error) throw new Error(error.message)

      // 3. Create order record
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress: address,
          paymentIntentId: paymentIntent.id,
          total: getTotal(),
          subtotal: getTotal(),
        }),
      })
      const order = await orderRes.json()
      clearCart()
      onSuccess(order._id)
    } catch (err) {
      toast.error(err.message || 'Payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="border border-ravage-border p-4 bg-ravage-surface">
        <CardElement options={CARD_STYLE} />
      </div>
      <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
        <Lock size={10} /> Secured by Stripe. Test: 4242 4242 4242 4242
      </p>
      <button
        type="submit"
        disabled={processing || !stripe}
        className="btn-ravage btn-primary w-full py-4 mt-6 text-sm glow-red-hover disabled:opacity-60"
      >
        {processing ? 'Processing...' : `Pay ₹${useCartStore.getState().getTotal().toLocaleString()}`}
      </button>
    </form>
  )
}

export default function CheckoutClient({ user }) {
  const router = useRouter()
  const { items, getTotal } = useCartStore()
  const [step, setStep] = useState('address') // address | payment | success
  const [orderId, setOrderId] = useState(null)
  const [address, setAddress] = useState({
    name: user.name || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    phone: '',
  })

  useEffect(() => {
    if (items.length === 0 && step !== 'success') router.replace('/')
  }, [items, step, router])

  const handleSuccess = (id) => {
    setOrderId(id)
    setStep('success')
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-900/30 border border-green-800 flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✓</span>
          </div>
          <h1 className="font-display text-5xl text-white mb-4">ORDER CONFIRMED</h1>
          <p className="text-zinc-400 mb-2">Thank you for your order, {user.name}!</p>
          <p className="text-zinc-600 text-sm mb-8">Order #{orderId?.slice(-8).toUpperCase()}</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => router.push('/dashboard')} className="btn-ravage btn-primary px-6 py-3 text-sm">View Orders</button>
            <button onClick={() => router.push('/products')} className="btn-ravage btn-outline px-6 py-3 text-sm">Continue Shopping</button>
          </div>
        </div>
      </div>
    )
  }

  const total = getTotal()
  const shipping = total > 1999 ? 0 : 99
  const grandTotal = total + shipping

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Secure Checkout</p>
          <h1 className="font-display text-5xl text-white">CHECKOUT</h1>
        </div>

        <div className="grid md:grid-cols-[1fr_380px] gap-10">
          {/* Left: Form */}
          <div className="space-y-6">
            {/* Step 1: Address */}
            <div className="border border-ravage-border">
              <button
                onClick={() => setStep('address')}
                className="flex items-center justify-between w-full px-6 py-4 bg-ravage-surface"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 text-xs font-bold flex items-center justify-center ${step === 'address' ? 'bg-ravage-red text-white' : 'border border-ravage-border text-zinc-400'}`}>1</span>
                  <span className="font-condensed font-bold tracking-widest uppercase text-sm">Shipping Address</span>
                </div>
                <ChevronDown size={16} className={`text-zinc-500 transition-transform ${step === 'address' ? 'rotate-180' : ''}`} />
              </button>

              {step === 'address' && (
                <div className="p-6 space-y-4 border-t border-ravage-border">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: 'name', label: 'Full Name', col: 'full' },
                      { key: 'phone', label: 'Phone Number', col: 'full' },
                      { key: 'street', label: 'Street Address', col: 'full' },
                      { key: 'city', label: 'City' },
                      { key: 'state', label: 'State' },
                      { key: 'postalCode', label: 'PIN Code' },
                      { key: 'country', label: 'Country' },
                    ].map(({ key, label, col }) => (
                      <div key={key} className={col === 'full' ? 'sm:col-span-2' : ''}>
                        <label className="font-condensed text-xs tracking-widest uppercase text-zinc-500 block mb-1.5">{label}</label>
                        <input
                          value={address[key]}
                          onChange={(e) => setAddress({ ...address, [key]: e.target.value })}
                          className="input-ravage"
                          placeholder={label}
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      const required = ['name', 'street', 'city', 'state', 'postalCode']
                      const missing = required.filter((k) => !address[k].trim())
                      if (missing.length) { toast.error('Please fill all required fields'); return }
                      setStep('payment')
                    }}
                    className="btn-ravage btn-primary px-8 py-3.5 text-sm"
                  >
                    Continue to Payment
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Payment */}
            {step === 'payment' && (
              <div className="border border-ravage-border">
                <div className="flex items-center gap-3 px-6 py-4 bg-ravage-surface">
                  <span className="w-6 h-6 bg-ravage-red text-white text-xs font-bold flex items-center justify-center">2</span>
                  <span className="font-condensed font-bold tracking-widest uppercase text-sm">Payment</span>
                </div>
                <div className="p-6 border-t border-ravage-border">
                  <Elements stripe={stripePromise}>
                    <PaymentForm user={user} address={address} onSuccess={handleSuccess} />
                  </Elements>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="space-y-4">
            <h3 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500">Order Summary</h3>
            <div className="border border-ravage-border divide-y divide-ravage-border">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex gap-3 p-4">
                  <div className="relative w-14 h-16 bg-ravage-surface flex-shrink-0">
                    {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-ravage-red text-white text-[10px] font-bold flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-condensed font-semibold text-white text-sm truncate">{item.name}</p>
                    <p className="text-xs text-zinc-500">Size: {item.size}</p>
                  </div>
                  <p className="font-condensed font-bold text-white text-sm">
                    ₹{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
              <div className="p-4 space-y-2">
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>Subtotal</span><span>₹{total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-500' : ''}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                {shipping === 0 && (
                  <p className="text-xs text-green-600">Free shipping on orders above ₹1,999!</p>
                )}
                <div className="flex justify-between font-condensed font-bold text-white text-lg pt-2 border-t border-ravage-border">
                  <span>Total</span><span className="text-ravage-red">₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
