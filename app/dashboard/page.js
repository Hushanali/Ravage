import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'
import Link from 'next/link'

const STATUS_STYLES = {
  pending:    'border-yellow-700 text-yellow-500 bg-yellow-950/30',
  processing: 'border-blue-700 text-blue-400 bg-blue-950/30',
  shipped:    'border-purple-700 text-purple-400 bg-purple-950/30',
  delivered:  'border-green-700 text-green-400 bg-green-950/30',
  cancelled:  'border-red-900 text-red-500 bg-red-950/30',
}

async function getUserOrders(userId) {
  await connectDB()
  return Order.find({ user: userId }).sort('-createdAt').lean()
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const orders = await getUserOrders(session.user.id)

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-10">
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Account</p>
          <h1 className="font-display text-5xl text-white">MY ORDERS</h1>
          <p className="text-zinc-500 mt-2">Welcome back, {session.user.name}</p>
        </div>

        {/* Nav tabs */}
        <div className="flex gap-1 mb-8 border-b border-ravage-border">
          {['Orders', 'Profile', 'Wishlist'].map((tab, i) => (
            <Link
              key={tab}
              href={i === 0 ? '/dashboard' : i === 1 ? '/dashboard/profile' : '/dashboard/wishlist'}
              className={`px-5 py-3 font-condensed font-bold text-xs tracking-widest uppercase transition-all
                ${i === 0 ? 'text-white border-b-2 border-ravage-red' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {tab}
            </Link>
          ))}
        </div>

        {/* Orders */}
        {orders.length === 0 ? (
          <div className="text-center py-24 border border-ravage-border">
            <p className="font-display text-4xl text-zinc-700 mb-4">NO ORDERS YET</p>
            <p className="text-zinc-600 mb-6">Time to gear up, fighter.</p>
            <Link href="/products" className="btn-ravage btn-primary px-8 py-3 text-sm">
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
              })
              return (
                <div key={order._id.toString()} className="border border-ravage-border bg-ravage-surface overflow-hidden">
                  {/* Order header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-ravage-border">
                    <div className="flex flex-wrap items-center gap-6 text-sm">
                      <div>
                        <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Order</p>
                        <p className="font-condensed font-bold text-white">
                          #{order._id.toString().slice(-8).toUpperCase()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Date</p>
                        <p className="font-condensed text-zinc-300">{date}</p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Total</p>
                        <p className="font-condensed font-bold text-ravage-red">₹{order.total.toLocaleString()}</p>
                      </div>
                    </div>
                    <span className={`border text-xs font-condensed font-bold px-3 py-1 tracking-widest uppercase ${STATUS_STYLES[order.status] || ''}`}>
                      {order.status}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-ravage-border/50">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-4 px-5 py-3">
                        <div className="w-10 h-12 bg-ravage-surface-2 flex-shrink-0 overflow-hidden">
                          {item.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-condensed font-semibold text-white text-sm tracking-wide truncate">{item.name}</p>
                          <p className="text-xs text-zinc-500">Size: {item.size} · Qty: {item.quantity}</p>
                        </div>
                        <p className="font-condensed font-bold text-zinc-300 text-sm">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Tracking */}
                  {order.trackingNumber && (
                    <div className="px-5 py-3 bg-ravage-surface-2 border-t border-ravage-border">
                      <p className="text-xs font-condensed tracking-wider uppercase text-zinc-500">
                        Tracking: <span className="text-white font-bold">{order.trackingNumber}</span>
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
