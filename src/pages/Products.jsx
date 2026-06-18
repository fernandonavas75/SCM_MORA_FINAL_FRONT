import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products'
import Topbar from '../components/Topbar'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { Package2, Tag } from 'lucide-react'

const fmtMoney = (n) => n != null ? `$${Number(n).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'

export default function Products() {
  const [products, setProducts] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchProducts({ page, limit: 20 })
      .then(r => setProducts(r.data || []))
      .finally(() => setLoading(false))
  }, [page])

  return (
    <>
      <Topbar title="Productos" subtitle="Catálogo de productos disponibles" />
      <main className="p-6 flex-1 space-y-4">
        <div className="card overflow-hidden">
          {loading ? (
            <Spinner />
          ) : products.length === 0 ? (
            <div className="py-16 text-center text-gray-500 text-sm">No hay productos disponibles.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      {['ID','Nombre','Categoría','Precio','Descripción'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => (
                      <tr key={p.product_id ?? p.id ?? i} className={`border-b border-gray-800/50 hover:bg-gray-800/30 transition ${i % 2 === 0 ? '' : 'bg-gray-900/20'}`}>
                        <td className="px-4 py-3 font-mono text-xs text-gray-500">#{p.product_id ?? p.id ?? '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-brand-600/15 flex items-center justify-center flex-shrink-0">
                              <Package2 size={13} className="text-brand-400" />
                            </div>
                            <span className="text-gray-200 font-medium">{p.product_name || p.name || '—'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {(p.category_name || p.category) ? (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <Tag size={11} /> {p.category_name || p.category}
                            </span>
                          ) : <span className="text-gray-600">—</span>}
                        </td>
                        <td className="px-4 py-3 font-semibold text-white">{fmtMoney(p.unit_price ?? p.price)}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{p.description || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} limit={20} onPageChange={setPage} />
            </>
          )}
        </div>
      </main>
    </>
  )
}
