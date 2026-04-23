import './globals.css'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Providers from '@/components/Providers'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import CartWrapper from '@/components/CartWrapper'
import { Toaster } from 'react-hot-toast'
import { Bebas_Neue, Barlow_Condensed } from 'next/font/google'

const bebas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas',
})

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700', '900'],
  variable: '--font-barlow',
})

export const metadata = {
  title: { default: 'RAVAGE — MMA Performance Wear', template: '%s | RAVAGE' },
  description:
    'Premium MMA clothing built for fighters. High-performance T-shirts, shorts, and gear for champions.',
  keywords: ['MMA tshirt', 'UFC tshirt', 'MMA clothing', 'fight wear', 'gym wear', 'Ravage brand'],
  openGraph: {
    title: 'RAVAGE MMA Wear',
    description: 'High-performance gear for fighters',
    url: 'https://ravage.com',
    siteName: 'RAVAGE',
    type: 'website',
  },

}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="en" className='scroll-smooth'>
      <body className={`${barlow.variable} ${bebas.variable} bg-black text-white`}>
        <Providers session={session}>
          <Navbar />
          <CartWrapper />
          <main className='min-h-screen max-w-7xl mx-auto px-4'>{children}</main>
          <Footer />
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}