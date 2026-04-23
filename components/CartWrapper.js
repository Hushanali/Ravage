"use client"

import dynamic from 'next/dynamic'

const CartDrawer = dynamic(() => import('@/components/shop/CartDrawer'), {
    ssr: false,
})

export default function CartWrapper() {
    return <CartDrawer />
}