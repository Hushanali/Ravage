import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Order } from '@/models/Order'
import AdminOrderTable from './AdminOrderTable'

async function getAllOrders() {
  await connectDB()
  return Order.find().sort('-createdAt').populate('user', 'name email').lean()
}

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') redirect('/')

  const orders = await getAllOrders()
  const ordersJson = JSON.parse(JSON.stringify(orders))

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-1">Manage</p>
        <h1 className="font-display text-4xl text-white">ORDERS</h1>
      </div>
      <AdminOrderTable orders={ordersJson} />
    </div>
  )
}
