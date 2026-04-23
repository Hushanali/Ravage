import Link from 'next/link'
import { Instagram, Youtube, Twitter } from 'lucide-react'

const footerLinks = {
  Shop: [
    { label: 'All Products', href: '/products' },
    { label: 'T-Shirts', href: '/products?category=tshirt' },
    { label: 'Shorts', href: '/products?category=shorts' },
    { label: 'Hoodies', href: '/products?category=hoodie' },
    { label: 'Accessories', href: '/products?category=accessories' },
  ],
  Support: [
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'Shipping Policy', href: '/shipping' },
    { label: 'Returns', href: '/returns' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact', href: '/contact' },
  ],
  Company: [
    { label: 'About RAVAGE', href: '/about' },
    { label: 'Athletes', href: '/athletes' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-ravage-surface border-t border-ravage-border mt-24">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="font-display text-4xl text-white tracking-widest block mb-4">
              RAVAGE
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6 max-w-xs">
              Built for fighters. Worn by champions. Premium MMA performance wear engineered to dominate inside and outside the cage.
            </p>
            <div className="flex gap-4">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2 border border-ravage-border text-zinc-400 hover:text-white hover:border-ravage-red transition-colors">
                <Instagram size={18} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="p-2 border border-ravage-border text-zinc-400 hover:text-white hover:border-ravage-red transition-colors">
                <Youtube size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2 border border-ravage-border text-zinc-400 hover:text-white hover:border-ravage-red transition-colors">
                <Twitter size={18} />
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 className="font-condensed font-bold text-xs tracking-widest uppercase text-zinc-500 mb-4">
                {group}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter */}
      <div className="border-t border-ravage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-condensed font-bold text-sm tracking-widest uppercase text-white mb-1">
              Join the Fight
            </p>
            <p className="text-zinc-500 text-sm">Get exclusive drops, training tips & fighter offers.</p>
          </div>
          <form className="flex w-full md:w-auto gap-0">
            <input
              type="email"
              placeholder="your@email.com"
              className="input-ravage w-full md:w-64 border-r-0"
            />
            <button type="submit" className="btn-ravage btn-primary whitespace-nowrap px-6 py-0 text-xs">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-ravage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-zinc-600 text-xs">© {new Date().getFullYear()} RAVAGE. All rights reserved.</p>
          <p className="text-zinc-600 text-xs">Secure payments via Stripe</p>
        </div>
      </div>
    </footer>
  )
}
