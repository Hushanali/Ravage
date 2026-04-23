import { useCartStore } from '@/store/cartStore'
import toast from 'react-hot-toast'

export function useCart() {
  const store = useCartStore()

  const addToCart = ({ productId, name, image, size, price, quantity = 1 }) => {
    if (!size) {
      toast.error('Please select a size')
      return false
    }
    store.addItem({ productId, name, image, size, price, quantity })
    toast.success(`${name} added to cart`)
    return true
  }

  return {
    ...store,
    addToCart,
    itemCount: store.getItemCount(),
    total:     store.getTotal(),
  }
}
