import { useState, useEffect, useCallback } from 'react'

export function useProducts(initialParams = {}) {
  const [products, setProducts] = useState([])
  const [total, setTotal]       = useState(0)
  const [pages, setPages]       = useState(1)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const fetchProducts = useCallback(async (params = {}) => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams(
        Object.entries({ ...initialParams, ...params }).filter(([, v]) => v != null && v !== '')
      ).toString()
      const res  = await fetch(`/api/products?${qs}`)
      if (!res.ok) throw new Error('Failed to fetch products')
      const data = await res.json()
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, []) // eslint-disable-line

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return { products, total, pages, loading, error, refetch: fetchProducts }
}

export function useProduct(id) {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    if (!id) return
    const fetch_ = async () => {
      try {
        const res = await fetch(`/api/products/${id}`)
        if (!res.ok) throw new Error('Product not found')
        setProduct(await res.json())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetch_()
  }, [id])

  return { product, loading, error }
}
