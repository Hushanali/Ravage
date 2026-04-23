'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Plus, X, Upload, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const SIZES    = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']
const CATEGORIES = ['tshirt', 'shorts', 'hoodie', 'rashguard', 'accessories']

const empty = {
  name: '', slug: '', description: '', shortDescription: '',
  price: '', comparePrice: '', category: 'tshirt',
  material: '', sku: '', featured: false, isActive: true,
  tags: '', images: [],
  sizes: SIZES.map((s) => ({ size: s, stock: 0 })),
}

function toSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function ProductForm({ product }) {
  const router  = useRouter()
  const isEdit  = !!product

  const [form, setForm] = useState(
    isEdit
      ? {
          ...product,
          tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
          sizes: SIZES.map((s) => {
            const found = product.sizes?.find((sz) => sz.size === s)
            return { size: s, stock: found?.stock ?? 0 }
          }),
        }
      : { ...empty }
  )

  const [uploading, setUploading] = useState(false)
  const [saving,    setSaving]    = useState(false)

  /* ── Handlers ── */
  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleNameChange = (e) => {
    const name = e.target.value
    setForm((f) => ({ ...f, name, slug: isEdit ? f.slug : toSlug(name) }))
  }

  const handleStock = (size, val) =>
    setForm((f) => ({
      ...f,
      sizes: f.sizes.map((s) => s.size === size ? { ...s, stock: parseInt(val) || 0 } : s),
    }))

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const reader = new FileReader()
          return new Promise((res, rej) => {
            reader.onload = async () => {
              try {
                const r = await fetch('/api/upload', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ image: reader.result }),
                })
                const d = await r.json()
                if (!r.ok) throw new Error(d.error)
                res(d.url)
              } catch (err) { rej(err) }
            }
            reader.readAsDataURL(file)
          })
        })
      )
      setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }))
      toast.success(`${uploaded.length} image(s) uploaded`)
    } catch (err) {
      toast.error('Image upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (idx) =>
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price || !form.category) {
      toast.error('Name, price and category are required')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        price:        Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
        tags:         form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      }

      const url    = isEdit ? `/api/products/${product._id}` : '/api/products'
      const method = isEdit ? 'PUT' : 'POST'

      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')

      toast.success(isEdit ? 'Product updated!' : 'Product created!')
      router.push('/admin/products')
      router.refresh()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  /* ── Render ── */
  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">

      {/* ── Basic Info ── */}
      <section className="border border-ravage-border bg-ravage-surface p-6 space-y-5">
        <h2 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 border-b border-ravage-border pb-3">
          Basic Info
        </h2>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="label-field">Product Name *</label>
            <input value={form.name} onChange={handleNameChange} required
              className="input-ravage" placeholder="e.g. Combat Series Tee" />
          </div>
          <div>
            <label className="label-field">Slug (URL)</label>
            <input value={form.slug} onChange={(e) => set('slug', e.target.value)}
              className="input-ravage" placeholder="auto-generated" />
          </div>
          <div>
            <label className="label-field">SKU</label>
            <input value={form.sku} onChange={(e) => set('sku', e.target.value)}
              className="input-ravage" placeholder="RAV-001" />
          </div>
          <div>
            <label className="label-field">Category *</label>
            <select value={form.category} onChange={(e) => set('category', e.target.value)}
              className="input-ravage">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Material</label>
            <input value={form.material} onChange={(e) => set('material', e.target.value)}
              className="input-ravage" placeholder="e.g. 100% Polyester" />
          </div>
        </div>

        <div>
          <label className="label-field">Short Description</label>
          <input value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)}
            className="input-ravage" placeholder="One-line product summary" />
        </div>

        <div>
          <label className="label-field">Full Description *</label>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)}
            rows={5} required className="input-ravage resize-none"
            placeholder="Detailed product description..." />
        </div>

        <div>
          <label className="label-field">Tags (comma-separated)</label>
          <input value={form.tags} onChange={(e) => set('tags', e.target.value)}
            className="input-ravage" placeholder="mma, training, fighter, summer" />
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="border border-ravage-border bg-ravage-surface p-6 space-y-5">
        <h2 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 border-b border-ravage-border pb-3">
          Pricing
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="label-field">Price (₹) *</label>
            <input type="number" value={form.price} onChange={(e) => set('price', e.target.value)}
              required min="0" className="input-ravage" placeholder="1299" />
          </div>
          <div>
            <label className="label-field">Compare Price (₹)</label>
            <input type="number" value={form.comparePrice} onChange={(e) => set('comparePrice', e.target.value)}
              min="0" className="input-ravage" placeholder="1599 (original / strikethrough)" />
          </div>
        </div>
      </section>

      {/* ── Images ── */}
      <section className="border border-ravage-border bg-ravage-surface p-6 space-y-4">
        <h2 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 border-b border-ravage-border pb-3">
          Product Images
        </h2>

        {/* Thumbnails */}
        {form.images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {form.images.map((url, i) => (
              <div key={i} className="relative w-24 h-28 group">
                <Image src={url} alt={`img-${i}`} fill className="object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-6 h-6 bg-red-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={12} className="text-white" />
                </button>
                {i === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-ravage-red/80 text-white text-[9px] text-center py-0.5 font-condensed tracking-wider">
                    MAIN
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Upload button */}
        <label className={`flex items-center gap-3 px-5 py-4 border-2 border-dashed border-ravage-border
          cursor-pointer hover:border-ravage-red transition-colors ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 size={18} className="animate-spin text-zinc-400" /> : <Upload size={18} className="text-zinc-400" />}
          <span className="font-condensed text-sm tracking-wider text-zinc-400">
            {uploading ? 'Uploading...' : 'Click to upload images (JPG, PNG, WebP)'}
          </span>
          <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>
        <p className="text-xs text-zinc-600">First image is the main product photo. Hover to remove.</p>
      </section>

      {/* ── Inventory / Sizes ── */}
      <section className="border border-ravage-border bg-ravage-surface p-6 space-y-4">
        <h2 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 border-b border-ravage-border pb-3">
          Sizes & Stock
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {form.sizes.map(({ size, stock }) => (
            <div key={size}>
              <label className="label-field">{size}</label>
              <input type="number" value={stock} min="0"
                onChange={(e) => handleStock(size, e.target.value)}
                className="input-ravage" placeholder="0" />
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-600">Enter 0 for sizes that are out of stock. They will appear crossed out on the product page.</p>
      </section>

      {/* ── Settings ── */}
      <section className="border border-ravage-border bg-ravage-surface p-6 space-y-4">
        <h2 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 border-b border-ravage-border pb-3">
          Settings
        </h2>
        <div className="flex flex-col gap-3">
          {[
            { key: 'featured', label: 'Featured Product', desc: 'Show on homepage featured section' },
            { key: 'isActive', label: 'Active / Visible',  desc: 'Visible to shoppers on the store' },
          ].map(({ key, label, desc }) => (
            <label key={key} className="flex items-start gap-3 cursor-pointer group">
              <div
                onClick={() => set(key, !form[key])}
                className={`w-5 h-5 mt-0.5 border flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer
                  ${form[key] ? 'bg-ravage-red border-ravage-red' : 'border-ravage-border hover:border-zinc-400'}`}
              >
                {form[key] && <span className="text-white text-xs font-bold">✓</span>}
              </div>
              <div>
                <p className="font-condensed font-semibold text-white text-sm tracking-wide">{label}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* ── Submit ── */}
      <div className="flex gap-4">
        <button type="submit" disabled={saving}
          className="btn-ravage btn-primary px-10 py-4 text-sm disabled:opacity-60 flex items-center gap-2">
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
        </button>
        <button type="button" onClick={() => router.back()}
          className="btn-ravage btn-outline px-8 py-4 text-sm">
          Cancel
        </button>
      </div>

      {/* inline utility class for labels */}
      <style jsx>{`
        .label-field {
          display: block;
          font-family: var(--font-barlow);
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #71717a;
          margin-bottom: 6px;
        }
      `}</style>
    </form>
  )
}
