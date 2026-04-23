'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [form, setForm] = useState({ name: session?.user?.name || '', currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, currentPassword: form.currentPassword, newPassword: form.newPassword }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error)
      }
      await update({ name: form.name })
      toast.success('Profile updated!')
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }))
    } catch (err) {
      toast.error(err.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-2">Account</p>
          <h1 className="font-display text-5xl text-white">MY PROFILE</h1>
        </div>

        {/* Nav tabs */}
        <div className="flex gap-1 mb-8 border-b border-ravage-border">
          {[
            { label: 'Orders', href: '/dashboard' },
            { label: 'Profile', href: '/dashboard/profile' },
            { label: 'Wishlist', href: '/dashboard/wishlist' },
          ].map((tab, i) => (
            <Link key={tab.label} href={tab.href}
              className={`px-5 py-3 font-condensed font-bold text-xs tracking-widest uppercase transition-all
                ${i === 1 ? 'text-white border-b-2 border-ravage-red' : 'text-zinc-500 hover:text-zinc-300'}`}>
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="max-w-lg">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8 p-5 border border-ravage-border bg-ravage-surface">
            <div className="w-14 h-14 bg-ravage-red flex items-center justify-center font-display text-3xl text-white">
              {session?.user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-condensed font-bold text-white tracking-wide">{session?.user?.name}</p>
              <p className="text-sm text-zinc-500">{session?.user?.email}</p>
              {session?.user?.role === 'admin' && (
                <span className="text-xs font-condensed tracking-wider uppercase text-ravage-red font-bold">Admin</span>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleUpdate} className="space-y-5">
            <div>
              <label className="font-condensed text-xs tracking-widest uppercase text-zinc-400 block mb-2">Full Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-ravage" placeholder="Your Name" />
            </div>
            <div className="border-t border-ravage-border pt-5">
              <p className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-400 mb-4">Change Password</p>
              {['currentPassword', 'newPassword', 'confirmPassword'].map((key) => (
                <div key={key} className="mb-4">
                  <label className="font-condensed text-xs tracking-widest uppercase text-zinc-500 block mb-2">
                    {key === 'currentPassword' ? 'Current Password' : key === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                  </label>
                  <input type="password" value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="input-ravage" placeholder="••••••••" />
                </div>
              ))}
            </div>
            <button type="submit" disabled={saving}
              className="btn-ravage btn-primary px-8 py-3.5 text-sm disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
