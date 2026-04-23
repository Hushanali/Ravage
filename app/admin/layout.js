import Link from 'next/link'
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart2 } from 'lucide-react'

const adminLinks = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Products',  href: '/admin/products', icon: Package },
  { label: 'Orders',   href: '/admin/orders',   icon: ShoppingCart },
]

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen pt-16 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-ravage-surface border-r border-ravage-border fixed left-0 top-16 bottom-0 hidden md:flex flex-col">
        <div className="px-4 py-5 border-b border-ravage-border">
          <p className="font-condensed font-bold text-xs tracking-widest uppercase text-ravage-red">Admin Panel</p>
          <p className="font-display text-xl text-white tracking-widest mt-0.5">RAVAGE</p>
        </div>
        <nav className="flex-1 py-4">
          {adminLinks.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-4 py-3 font-condensed text-sm tracking-wider uppercase text-zinc-400
                         hover:text-white hover:bg-ravage-surface-2 transition-all group">
              <Icon size={16} className="group-hover:text-ravage-red transition-colors" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-ravage-border">
          <Link href="/" className="text-xs text-zinc-600 hover:text-zinc-400 font-condensed tracking-wider uppercase">
            ← Back to Store
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 md:ml-56 min-h-screen bg-ravage-black">
        {children}
      </main>
    </div>
  )
}
