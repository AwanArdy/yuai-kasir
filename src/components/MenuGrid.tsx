import type { CartItem, Category, Product } from '../types'
import { formatRupiah } from '../utils/format'
import { Icon } from './Icon'

interface MenuGridProps {
  products: Product[]
  categories: Category[]
  selectedCategoryId: string
  search: string
  onSearchChange: (value: string) => void
  cart: CartItem[]
  onAdd: (product: Product) => void
  onRemoveOne: (productId: string) => void
  onCategoryChange: (id: string) => void
}

function ProductCard({
  product,
  qty,
  disabled,
  onAdd,
  onRemoveOne,
}: {
  product: Product
  qty: number
  disabled: boolean
  onAdd: () => void
  onRemoveOne: () => void
}) {
  return (
    <div className="bg-surface rounded-xl border border-outline-variant cursor-pointer group flex flex-col p-3 gap-2 shadow-card hover:border-primary transition-colors">
      <div className="w-full aspect-square relative rounded-md overflow-hidden bg-surface-container-low">
        <img
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
        />
        {product.stock <= product.lowStockThreshold && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-semantic-warning-bg text-semantic-warning text-xs font-semibold">
            Stok {product.stock}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm font-bold text-on-surface leading-tight">{product.name}</h3>
        <p className="text-sm text-on-surface-variant">{product.category}</p>
        <p className="text-sm font-bold text-on-surface font-display">{formatRupiah(product.price)}</p>
      </div>
      <div className="flex items-center justify-between mt-auto pt-1">
        {qty === 0 ? (
          <button
            onClick={onAdd}
            disabled={disabled}
            className="w-full h-9 flex items-center justify-center gap-1.5 bg-primary text-on-primary rounded-md text-sm font-semibold hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Icon name="add" className="text-[18px]" />
            Tambah
          </button>
        ) : (
          <>
            <button
              onClick={onRemoveOne}
              className="w-9 h-9 flex items-center justify-center bg-surface-container rounded-md text-on-surface-variant hover:bg-surface-container-highest"
            >
              <Icon name="remove" />
            </button>
            <span className="text-sm font-semibold">{qty}</span>
            <button
              onClick={onAdd}
              disabled={disabled}
              className="w-9 h-9 flex items-center justify-center bg-primary text-on-primary rounded-md hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed"
              title={disabled ? 'Stok tidak mencukupi' : 'Tambah'}
            >
              <Icon name="add" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function MenuGrid({
  products,
  categories,
  selectedCategoryId,
  search,
  onSearchChange,
  cart,
  onAdd,
  onRemoveOne,
  onCategoryChange,
}: MenuGridProps) {
  const qtyOf = (id: string) => cart.find((c) => c.productId === id)?.qty ?? 0

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-on-surface">List Menu</h2>
        <div className="relative w-full sm:w-72">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            placeholder="Search menu..."
            type="text"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto hide-scroll pb-0.5">
        {categories.map((category) => {
          const active = category.id === selectedCategoryId
          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-transparent text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {category.name}
            </button>
          )
        })}
      </div>

      <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 overflow-y-auto pr-0.5 hide-scroll gap-4 min-h-0">
        {products.map((product) => {
          const qty = qtyOf(product.id)
          const disabled = qty >= product.stock
          return (
            <ProductCard
              key={product.id}
              product={product}
              qty={qty}
              disabled={disabled}
              onAdd={() => onAdd(product)}
              onRemoveOne={() => onRemoveOne(product.id)}
            />
          )
        })}
        {products.length === 0 && (
          <div className="col-span-full py-16 text-center text-on-surface-variant">
            <Icon name="search_off" className="text-[32px] mx-auto mb-2" />
            <p className="text-sm">Tidak ada menu yang cocok</p>
          </div>
        )}
      </div>
    </div>
  )
}