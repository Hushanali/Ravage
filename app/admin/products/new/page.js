import ProductForm from '@/components/admin/ProductForm'

export const metadata = { title: 'Add Product — Admin' }

export default function NewProductPage() {
  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="font-condensed text-xs tracking-[4px] uppercase text-ravage-red mb-1">Admin</p>
        <h1 className="font-display text-4xl text-white">ADD PRODUCT</h1>
      </div>
      <ProductForm />
    </div>
  )
}
