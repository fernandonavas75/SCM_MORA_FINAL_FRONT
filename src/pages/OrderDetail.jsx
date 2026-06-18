import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchOrder } from '../api/orders'
import Topbar from '../components/Topbar'
import Spinner from '../components/Spinner'
import { DeliveryBadge, RiskBadge, StatusBadge } from '../components/Badges'
import {
  ArrowLeft, Calendar, MapPin, User, CreditCard,
  Package, DollarSign, Hash
} from 'lucide-react'

const fmtDate = (d) => {
  if (!d) return '—'
  const dt = new Date(d)
  return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()}`
}
const fmtMoney = (n) => n != null ? `$${Number(n).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center mt-0.5 flex-shrink-0">
        <Icon size={14} className="text-gray-400" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-sm text-white font-medium mt-0.5">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchOrder(id)
      .then(setOrder)
      .catch(() => setError('No se pudo cargar la orden.'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <>
      <Topbar title={`Orden #${id}`} subtitle="Detalle completo de la orden" />
      <main className="p-6 flex-1 space-y-5">
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition font-medium"
        >
          <ArrowLeft size={16} /> Volver a Órdenes
        </button>

        {loading ? <Spinner /> : error ? (
          <div className="card p-8 text-center text-red-400">{error}</div>
        ) : (
          <>
            {/* Header Card */}
            <div className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Orden</p>
                  <h2 className="text-2xl font-extrabold text-white">#{order.order_id}</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={order.order_status} />
                  <DeliveryBadge status={order.delivery_status} />
                  <RiskBadge risk={order.late_delivery_risk} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                <InfoRow icon={Calendar} label="Fecha de Orden" value={fmtDate(order.order_date)} />
                <InfoRow icon={Calendar} label="Fecha de Envío" value={fmtDate(order.shipping_date)} />
                <InfoRow icon={MapPin}   label="Ciudad / País"  value={`${order.order_city || ''} ${order.order_country ? `(${order.order_country})` : ''}`} />
                <InfoRow icon={MapPin}   label="Región"         value={order.order_region} />
                <InfoRow icon={User}     label="Cliente ID"     value={order.customer_id ? `#${order.customer_id}` : null} />
                <InfoRow icon={User}     label="Segmento"       value={order.segment} />
                <InfoRow icon={CreditCard} label="Tipo de Pago" value={order.payment_type} />
                <InfoRow icon={Hash}     label="Días de Envío"  value={order.shipping_days != null ? `${order.shipping_days} días` : null} />
              </div>

              {/* Financials */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-800">
                <div className="bg-gray-800/50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Ventas</p>
                  <p className="text-xl font-bold text-white">{fmtMoney(order.sales)}</p>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Profit</p>
                  <p className={`text-xl font-bold ${Number(order.profit) >= 0 ? 'text-brand-400' : 'text-red-400'}`}>
                    {fmtMoney(order.profit)}
                  </p>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Descuento</p>
                  <p className="text-xl font-bold text-orange-400">
                    {order.discount != null ? `${(Number(order.discount) * 100).toFixed(0)}%` : '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            {order.items && order.items.length > 0 && (
              <div className="card overflow-hidden">
                <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-800">
                  <Package size={16} className="text-brand-400" />
                  <h2 className="font-semibold text-white text-sm">Productos en esta Orden</h2>
                  <span className="ml-1 text-xs text-gray-500">({order.items.length} items)</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-800 bg-gray-900/50">
                        {['Producto','Categoría','Cantidad','Precio Unit.','Ventas','Profit','Descuento'].map(h => (
                          <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, i) => (
                        <tr key={i} className={`border-b border-gray-800/50 ${i % 2 === 0 ? '' : 'bg-gray-900/20'}`}>
                          <td className="px-4 py-3 text-gray-200 font-medium">{item.product_name || '—'}</td>
                          <td className="px-4 py-3 text-gray-400 text-xs">{item.category_name || '—'}</td>
                          <td className="px-4 py-3 text-gray-300 font-mono">{item.quantity ?? '—'}</td>
                          <td className="px-4 py-3 text-gray-300">{fmtMoney(item.unit_price)}</td>
                          <td className="px-4 py-3 font-semibold text-white">{fmtMoney(item.sales)}</td>
                          <td className={`px-4 py-3 font-semibold ${Number(item.profit) >= 0 ? 'text-brand-400' : 'text-red-400'}`}>
                            {fmtMoney(item.profit)}
                          </td>
                          <td className="px-4 py-3 text-orange-400 text-xs">
                            {item.discount != null ? `${(Number(item.discount) * 100).toFixed(0)}%` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}
