import { Loader2 } from 'lucide-react'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const base = 'btn-ravage inline-flex items-center justify-center gap-2 transition-all'
  const variants = {
    primary: 'btn-primary',
    outline: 'btn-outline',
    ghost: 'bg-transparent text-zinc-400 hover:text-white border-transparent',
    danger: 'bg-red-900 text-white hover:bg-red-800 border border-red-800',
  }
  const sizes = {
    sm: 'text-xs px-4 py-2.5 tracking-widest',
    md: 'text-xs px-6 py-3.5 tracking-widest',
    lg: 'text-sm px-8 py-4 tracking-widest',
  }

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled || loading ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  )
}
