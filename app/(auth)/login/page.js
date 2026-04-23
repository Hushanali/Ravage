'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const res = await signIn('credentials', {
      redirect: false,
      email: form.email,
      password: form.password,
    })
    setLoading(false)
    if (res?.error) {
      toast.error('Invalid email or password')
    } else {
      toast.success('Welcome back!')
      router.push(callbackUrl)
    }
  }

  const handleGoogle = () => signIn('google', { callbackUrl })

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-grid">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="font-display text-5xl text-white tracking-widest hover:text-ravage-red transition-colors">
            RAVAGE
          </Link>
          <p className="text-zinc-500 text-sm mt-2 font-condensed tracking-wider uppercase">
            Sign in to your account
          </p>
        </div>

        {/* Card */}
        <div className="bg-ravage-surface border border-ravage-border p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="font-condensed text-xs tracking-widest uppercase text-zinc-400 block mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-ravage"
                placeholder="fighter@example.com"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-condensed text-xs tracking-widest uppercase text-zinc-400">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-zinc-500 hover:text-ravage-red transition-colors">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-ravage"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-ravage btn-primary w-full py-4 text-sm mt-2 disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-ravage-border" />
            <span className="text-xs text-zinc-600 font-condensed tracking-wider uppercase">or</span>
            <div className="flex-1 h-px bg-ravage-border" />
          </div>

          <button
            onClick={handleGoogle}
            className="btn-ravage btn-outline w-full py-4 text-sm flex items-center justify-center gap-3"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-zinc-500 mt-6">
            New fighter?{' '}
            <Link href="/register" className="text-ravage-red hover:text-red-400 font-condensed font-semibold">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
