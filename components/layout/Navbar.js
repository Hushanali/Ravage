'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingBag, Heart, Search, User, Menu, X, ChevronDown } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { usePathname } from 'next/navigation'
import SearchBar from './SearchBar'

const navLinks = [
  { label: 'Shop', href: '/products' },
  {
    label: 'Categories',
    children: [
      { label: 'T-Shirts', href: '/products/tshirt' },
      { label: 'Shorts', href: '/products/shorts' },
      { label: 'Hoodies', href: '/products/hoodie' },
      { label: 'Accessories', href: '/products/accessories' },
    ],
  },
  { label: 'Featured', href: '/products?featured=true' },
  { label: 'About', href: '/about' },
]

export default function Navbar() {
  const { data: session } = useSession()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [dropdown, setDropdown] = useState(null)
  const openCart = useCartStore((state) => state.openCart)
  const itemCount = useCartStore((state) => state.items.length)
  const wishlist = useWishlistStore((state) => state.items)
  const pathname = usePathname()

  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
    setDropdown(null)
  }, [pathname])


  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 10
      setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev))
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
          ? 'bg-black/90 shadow-lg backdrop-blur-lg border-b border-white/10'
          : 'bg-black/60 backdrop-blur-sm'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo */}
            <Link href="/" className="font-display text-3xl md:text-4xl text-white tracking-[0.2em] hover:text-ravage-red transition-colors">
              RAVAGE
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) =>
                link.children ? (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setDropdown(link.label)}
                    onMouseLeave={() => setDropdown(null)}
                  >
                    <button
                      onClick={() =>
                        setDropdown(dropdown === link.label ? null : link.label)
                      }
                      className="flex items-center gap-1 font-condensed font-semibold text-sm tracking-widest uppercase text-zinc-300 hover:text-white transition-colors">
                      {link.label}
                      <ChevronDown size={14} className={`transition-transform ${dropdown === link.label ? 'rotate-180' : ''}`} />
                    </button>
                    {dropdown === link.label && (
                      <div className="absolute top-full left-0 pt-2 w-48">
                        <div className="bg-ravage-surface border border-ravage-border">
                          {link.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className="block px-4 py-3 font-condensed text-sm tracking-wider uppercase text-zinc-300 hover:text-white hover:bg-ravage-surface-2 hover:pl-6 transition-all"
                              onClick={() => setDropdown(null)}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`font-condensed font-semibold text-sm tracking-widest uppercase transition-colors px-2 py-1 ${pathname === link.href
                      ? 'text-white border-b-2 border-ravage-red'
                      : 'text-zinc-300 hover:text-white'
                      }`}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-4">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-zinc-400 hover:text-white transition-colors"
                aria-label="Search"
              >
                <Search size={20} />
              </button>

              <Link href="/dashboard/wishlist" className="relative p-2 text-zinc-400 hover:text-white transition-colors hidden sm:block">
                <Heart size={20} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-ravage-red text-white text-xs w-4 h-4 flex items-center justify-center font-bold">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {session ? (
                <div className="relative group hidden md:block">
                  <button className="flex items-center gap-2 p-2 text-zinc-400 hover:text-white transition-colors">
                    <User size={20} />
                  </button>
                  <div className="absolute right-0 top-full pt-2 w-48 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity">
                    <div className="bg-ravage-surface border border-ravage-border">
                      <div className="px-4 py-3 border-b border-ravage-border">
                        <p className="text-xs text-zinc-500 uppercase tracking-wider">Signed in as</p>
                        <p className="text-sm text-white truncate">{session.user.name}</p>
                      </div>
                      <Link href="/dashboard" className="block px-4 py-3 text-sm font-condensed tracking-wider uppercase text-zinc-300 hover:text-white hover:bg-ravage-surface-2 transition-all">My Orders</Link>
                      {session?.user?.role === 'admin' && (
                        <Link href="/admin" className="block px-4 py-3 text-sm font-condensed tracking-wider uppercase text-ravage-red hover:bg-ravage-surface-2 transition-all">Admin Panel</Link>
                      )}
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="w-full text-left px-4 py-3 text-sm font-condensed tracking-wider uppercase text-zinc-300 hover:text-white hover:bg-ravage-surface-2 transition-all"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link href="/login" className="hidden md:block font-condensed font-semibold text-sm tracking-widest uppercase text-zinc-300 hover:text-white transition-colors px-2">
                  Login
                </Link>
              )}

              <button
                onClick={openCart}
                className="relative p-2 text-zinc-400 hover:text-white hover:scale-110 transition-all"
                aria-label="Cart"
              >
                <ShoppingBag size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-ravage-red text-white text-xs w-4 h-4 flex items-center justify-center font-bold">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 text-zinc-400 hover:text-white transition-colors"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-ravage-black border-t border-ravage-border">
            <div className="px-4 py-6 space-y-1">
              {navLinks.map((link) =>
                link.children ? (
                  <div key={link.label}>
                    <p className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 px-2 py-2">{link.label}</p>
                    {link.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        onClick={() => setMobileOpen(false)}
                        className="block px-4 py-3 font-condensed text-sm tracking-widest uppercase text-zinc-300 hover:text-white"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block px-2 py-3 font-condensed font-semibold text-sm tracking-widest uppercase text-zinc-300 hover:text-white border-b border-ravage-border/40"
                  >
                    {link.label}
                  </Link>
                )
              )}
              <div className="pt-4 flex gap-4">
                {session ? (
                  <>
                    <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="btn-ravage btn-outline flex-1 text-center text-xs py-3">My Orders</Link>
                    <button onClick={() => signOut()} className="btn-ravage btn-primary flex-1 text-xs py-3">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-ravage btn-outline flex-1 text-center text-xs py-3">Login</Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-ravage btn-primary flex-1 text-center text-xs py-3">Register</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="h-16 md:h-20" />

      {/* Search Modal */}
      {searchOpen && <SearchBar onClose={() => setSearchOpen(false)} />}
    </>
  )
}
