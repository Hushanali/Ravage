'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminProductList({ products }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(null)

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast.success('Product deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete product')
    } finally {
      setDeleting(null)
    }
  }

  const toggleActive = async (product) => {
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !product.isActive }),
      })
      if (!res.ok) throw new Error()
      toast.success(product.isActive ? 'Product hidden' : 'Product visible')
      router.refresh()
    } catch {
      toast.error('Failed to update product')
    }
  }

  return (
    <div className="border border-ravage-border overflow-x-auto">
      <table className="w-full text-sm min-w-[700px]">
        <thead className="bg-ravage-surface border-b border-ravage-border">
          <tr>
            {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
              <th key={h} className="text-left px-4 py-3 font-condensed text-xs tracking-widest uppercase text-zinc-500">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ravage-border">
          {products.map((product) => {
            const totalStock = product.sizes?.reduce((s, sz) => s + sz.stock, 0) || 0
            return (
              <tr key={product._id} className="hover:bg-ravage-surface/60 transition-colors">
                {/* Product */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-12 bg-ravage-surface-2 flex-shrink-0">
                      {product.images?.[0] && (
                        <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                      )}
                    </div>
                    <div>
                      <p className="font-condensed font-semibold text-white tracking-wide text-xs">{product.name}</p>
                      <p className="text-zinc-600 text-xs">{product.slug}</p>
                    </div>
                  </div>
                </td>
                {/* Category */}
                <td className="px-4 py-3">
                  <span className="font-condensed text-xs tracking-wider uppercase text-zinc-400">{product.category}</span>
                </td>
                {/* Price */}
                <td className="px-4 py-3 font-condensed font-bold text-ravage-red">₹{product.price?.toLocaleString()}</td>
                {/* Stock */}
                <td className="px-4 py-3">
                  <span className={`font-condensed font-bold text-xs ${totalStock === 0 ? 'text-red-500' : totalStock < 10 ? 'text-yellow-500' : 'text-green-500'}`}>
                    {totalStock} units
                  </span>
                </td>
                {/* Status */}
                <td className="px-4 py-3">
                  <span className={`font-condensed font-bold text-xs tracking-wider uppercase ${product.isActive ? 'text-green-400' : 'text-zinc-600'}`}>
                    {product.isActive ? 'Active' : 'Hidden'}
                  </span>
                </td>
                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/products/${product._id}`}
                      className="p-1.5 text-zinc-500 hover:text-white border border-ravage-border hover:border-zinc-500 transition-colors">
                      <Pencil size={14} />
                    </Link>
                    <button onClick={() => toggleActive(product)}
                      className="p-1.5 text-zinc-500 hover:text-yellow-400 border border-ravage-border hover:border-yellow-700 transition-colors">
                      {product.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      onClick={() => handleDelete(product._id, product.name)}
                      disabled={deleting === product._id}
                      className="p-1.5 text-zinc-500 hover:text-ravage-red border border-ravage-border hover:border-red-900 transition-colors disabled:opacity-40">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {products.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-condensed text-zinc-600 tracking-wider uppercase">No products yet.</p>
          <Link href="/admin/products/new" className="btn-ravage btn-primary px-6 py-3 text-xs mt-4 inline-block">
            Add First Product
          </Link>
        </div>
      )}
    </div>
  )
}
