import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import CheckoutClient from './CheckoutClient'

export const metadata = { title: 'Checkout' }

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login?callbackUrl=/checkout')
  return <CheckoutClient user={session.user} />
}
