import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'
import { Product } from '@/models/Product'
import { User } from '@/models/User'

async function getStats() {
  await connectDB()
  const [totalOrders, totalProducts, totalUsers, revenueData, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'user' }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.find().sort('-createdAt').limit(5).populate('user', 'name email').lean(),
  ])
  return {
    totalOrders,
    totalProducts,
    totalUsers,
    revenue: revenueData[0]?.total || 0,
    recentOrders,
  }
}

const STATUS_COLOR = {
  pending:    'text-yellow-500',
  processing: 'text-blue-400',
  shipped:    'text-purple-400',
  delivered:  'text-green-400',
  cancelled:  'text-red-500',
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') redirect('/')

  const stats = await getStats()

  const statCards = [
    { label: 'Total Revenue', value: `₹${stats.revenue.toLocaleString()}`, sub: 'All time' },
    { label: 'Total Orders', value: stats.totalOrders, sub: 'All orders' },
    { label: 'Products', value: stats.totalProducts, sub: 'Active listings' },
    { label: 'Customers', value: stats.totalUsers, sub: 'Registered users' },
  ]

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-1">Overview</p>
        <h1 className="font-display text-4xl text-white">DASHBOARD</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map((s) => (
          <div key={s.label} className="bg-ravage-surface border border-ravage-border p-5">
            <p className="font-condensed text-xs tracking-widest uppercase text-zinc-500 mb-2">{s.label}</p>
            <p className="font-display text-4xl text-ravage-red">{s.value}</p>
            <p className="text-xs text-zinc-600 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div>
        <h2 className="font-display text-2xl text-white mb-4">RECENT ORDERS</h2>
        <div className="border border-ravage-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ravage-surface border-b border-ravage-border">
              <tr>
                {['Order ID', 'Customer', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-condensed text-xs tracking-widest uppercase text-zinc-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ravage-border">
              {stats.recentOrders.map((order) => (
                <tr key={order._id.toString()} className="hover:bg-ravage-surface/60 transition-colors">
                  <td className="px-4 py-3 font-condensed font-bold text-white">
                    #{order._id.toString().slice(-8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{order.user?.name || 'Unknown'}</td>
                  <td className="px-4 py-3 font-bold text-ravage-red font-condensed">
                    ₹{order.total.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-condensed font-bold text-xs tracking-wider uppercase ${STATUS_COLOR[order.status] || 'text-zinc-400'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
