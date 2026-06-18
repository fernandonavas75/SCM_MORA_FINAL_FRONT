import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchOrders } from '../api/orders'
import Topbar from '../components/Topbar'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { DeliveryBadge, RiskBadge, StatusBadge } from '../components/Badges'
import { SlidersHorizontal, X, Search } from 'lucide-react'

const fmtDate = (d) => {
  if (!d) return '—'
  const dt = new Date(d)
  return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()}`
}

const EMPTY_FILTERS = {
  status: '', payment_type: '', delivery_status: '',
  late_delivery_risk: '', country: '', region: '',
  date_from: '', date_to: '',
}

export default function Orders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [applied, setApplied] = useState(EMPTY_FILTERS)
  const [showFilters, setShowFilters] = useState(false)

  const load = useCallback((p, f) => {
    setLoading(true)
    const params = { page: p, limit: 20 }
    Object.entries(f).forEach(([k, v]) => { if (v !== '') params[k] = v })
    fetchOrders(params)
      .then(r => setOrders(r.data || []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load(page, applied) }, [page, applied, load])

  const handleApply = () => { setApplied({ ...filters }); setPage(1); setShowFilters(false) }
  const handleClear  = () => { setFilters(EMPTY_FILTERS); setApplied(EMPTY_FILTERS); setPage(1) }

  const activeCount = Object.values(applied).filter(Boolean).length

  return (
    <>
      <Topbar title="Órdenes" subtitle="Gestión y seguimiento de pedidos" />
      <main className="p-6 flex-1 space-y-4">

        {/* Toolbar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition ${
              showFilters || activeCount
                ? 'bg-brand-600/20 border-brand-600/40 text-brand-400'
                : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <SlidersHorizontal size={15} />
            Filtros
            {activeCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                {activeCount}
              </span>
            )}
          </button>
          {activeCount > 0 && (
            <button onClick={handleClear} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition">
              <X size={13} /> Limpiar filtros
            </button>
          )}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="card p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Estado orden</label>
                <select
                  className="input-field w-full"
                  value={filters.status}
                  onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {['COMPLETE','PENDING','CANCELED','PROCESSING','CLOSED','ON_HOLD','SUSPECTED_FRAUD','PAYMENT_REVIEW'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Tipo de pago</label>
                <select
                  className="input-field w-full"
                  value={filters.payment_type}
                  onChange={e => setFilters(f => ({ ...f, payment_type: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {['DEBIT','TRANSFER','PAYMENT','CASH'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Estado entrega</label>
                <select
                  className="input-field w-full"
                  value={filters.delivery_status}
                  onChange={e => setFilters(f => ({ ...f, delivery_status: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {['Late delivery','Advance shipping','Shipping on time','Shipping canceled'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Riesgo entrega</label>
                <select
                  className="input-field w-full"
                  value={filters.late_delivery_risk}
                  onChange={e => setFilters(f => ({ ...f, late_delivery_risk: e.target.value }))}
                >
                  <option value="">Todos</option>
                  <option value="1">Riesgo alto</option>
                  <option value="0">Sin riesgo</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">País</label>
                <input
                  type="text"
                  className="input-field w-full"
                  placeholder="Ej: Ecuador"
                  value={filters.country}
                  onChange={e => setFilters(f => ({ ...f, country: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Región</label>
                <input
                  type="text"
                  className="input-field w-full"
                  placeholder="Ej: LATAM"
                  value={filters.region}
                  onChange={e => setFilters(f => ({ ...f, region: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Fecha desde</label>
                <input
                  type="date"
                  className="input-field w-full"
                  value={filters.date_from}
                  onChange={e => setFilters(f => ({ ...f, date_from: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">Fecha hasta</label>
                <input
                  type="date"
                  className="input-field w-full"
                  value={filters.date_to}
                  onChange={e => setFilters(f => ({ ...f, date_to: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-800">
              <button onClick={handleApply} className="btn-primary flex items-center gap-2">
                <Search size={14} /> Aplicar filtros
              </button>
              <button onClick={() => setShowFilters(false)} className="btn-secondary">
                Cerrar
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <Spinner />
          ) : orders.length === 0 ? (
            <div className="py-16 text-center text-gray-500 text-sm">No se encontraron órdenes con los filtros aplicados.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      {['ID','Fecha','Estado','País','Región','Tipo Pago','Estado Entrega','Riesgo'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr
                        key={o.order_id}
                        onClick={() => navigate(`/orders/${o.order_id}`)}
                        className={`border-b border-gray-800/50 cursor-pointer hover:bg-brand-600/5 transition ${i % 2 === 0 ? '' : 'bg-gray-900/20'}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-gray-400">#{o.order_id}</td>
                        <td className="px-4 py-3 text-gray-300 whitespace-nowrap">{fmtDate(o.order_date)}</td>
                        <td className="px-4 py-3"><StatusBadge status={o.order_status} /></td>
                        <td className="px-4 py-3 text-gray-300">{o.order_country || '—'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{o.order_region || '—'}</td>
                        <td className="px-4 py-3 text-gray-300 text-xs">{o.payment_type || '—'}</td>
                        <td className="px-4 py-3"><DeliveryBadge status={o.delivery_status} /></td>
                        <td className="px-4 py-3"><RiskBadge risk={o.late_delivery_risk} /></td>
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
