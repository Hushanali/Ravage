'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

const STATUS_STYLES = {
  pending:    'border-yellow-700 text-yellow-400',
  processing: 'border-blue-700 text-blue-400',
  shipped:    'border-purple-700 text-purple-400',
  delivered:  'border-green-700 text-green-400',
  cancelled:  'border-red-900 text-red-500',
}

export default function AdminOrderTable({ orders }) {
  const router = useRouter()
  const [updating, setUpdating] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const updateStatus = async (id, status) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast.success(`Order marked as ${status}`)
      router.refresh()
    } catch {
      toast.error('Failed to update order')
    } finally {
      setUpdating(null)
    }
  }

  const updateTracking = async (id) => {
    const trackingNumber = prompt('Enter tracking number:')
    if (!trackingNumber) return
    setUpdating(id)
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber }),
      })
      if (!res.ok) throw new Error()
      toast.success('Tracking number updated')
      router.refresh()
    } catch {
      toast.error('Failed to update tracking')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="space-y-3">
      {orders.length === 0 && (
        <div className="border border-ravage-border py-16 text-center">
          <p className="font-condensed text-zinc-600 tracking-wider uppercase">No orders yet.</p>
        </div>
      )}

      {orders.map((order) => (
        <div key={order._id} className="border border-ravage-border bg-ravage-surface overflow-hidden">
          {/* Row header */}
          <div
            className="flex flex-wrap items-center gap-4 px-5 py-4 cursor-pointer hover:bg-ravage-surface-2 transition-colors"
            onClick={() => setExpanded(expanded === order._id ? null : order._id)}
          >
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Order ID</p>
                <p className="font-condensed font-bold text-white">#{order._id.slice(-8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Customer</p>
                <p className="font-condensed text-zinc-300 truncate">{order.user?.name || 'N/A'}</p>
                <p className="text-xs text-zinc-600 truncate">{order.user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Total</p>
                <p className="font-condensed font-bold text-ravage-red">₹{order.total?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 font-condensed tracking-wider uppercase mb-0.5">Date</p>
                <p className="font-condensed text-zinc-400 text-xs">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
              {/* Status dropdown */}
              <select
                value={order.status}
                onChange={(e) => updateStatus(order._id, e.target.value)}
                disabled={updating === order._id}
                className={`bg-ravage-black border text-xs font-condensed font-bold tracking-widest uppercase px-3 py-2 outline-none
                  transition-colors disabled:opacity-50 ${STATUS_STYLES[order.status] || 'border-ravage-border text-zinc-400'}`}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>

              {/* Tracking */}
              <button
                onClick={() => updateTracking(order._id)}
                disabled={updating === order._id}
                className="btn-ravage btn-outline px-3 py-2 text-[10px] tracking-widest"
              >
                Track
              </button>
            </div>
          </div>

          {/* Expanded details */}
          {expanded === order._id && (
            <div className="border-t border-ravage-border px-5 py-4 grid sm:grid-cols-2 gap-6">
              {/* Items */}
              <div>
                <p className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 mb-3">Items</p>
                <div className="space-y-2">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-zinc-300">
                        {item.name} <span className="text-zinc-600">({item.size}) x{item.quantity}</span>
                      </span>
                      <span className="text-zinc-300 font-condensed">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-ravage-border pt-2 flex justify-between font-bold text-sm">
                    <span className="font-condensed text-white uppercase tracking-wider">Total</span>
                    <span className="font-condensed text-ravage-red">₹{order.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Shipping */}
              <div>
                <p className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 mb-3">Shipping Address</p>
                <div className="text-sm text-zinc-400 space-y-1">
                  <p className="text-white font-medium">{order.shippingAddress?.name}</p>
                  <p>{order.shippingAddress?.street}</p>
                  <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}</p>
                  <p>{order.shippingAddress?.country}</p>
                  {order.shippingAddress?.phone && <p>📞 {order.shippingAddress.phone}</p>}
                </div>
                {order.trackingNumber && (
                  <div className="mt-3 p-3 bg-ravage-surface-2 border border-ravage-border">
                    <p className="text-xs font-condensed tracking-wider uppercase text-zinc-500">Tracking</p>
                    <p className="font-condensed font-bold text-white">{order.trackingNumber}</p>
                  </div>
                )}
                <div className="mt-3 flex gap-3 text-xs text-zinc-600 font-condensed tracking-wider">
                  <span>Payment: <span className={order.paymentStatus === 'paid' ? 'text-green-400' : 'text-yellow-400'}>{order.paymentStatus}</span></span>
                  <span>·</span>
                  <span>{order.paymentMethod}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
