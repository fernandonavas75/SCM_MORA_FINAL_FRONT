import { useEffect, useState } from 'react'
import {
  fetchExecutiveDashboard,
  fetchShippingPerformance,
  fetchSalesByCategory,
  fetchMonthlyTrend,
  fetchKpiByMarket,
} from '../api/dashboard'
import { fetchOrders } from '../api/orders'
import Topbar from '../components/Topbar'
import KPICard from '../components/KPICard'
import Spinner from '../components/Spinner'
import { DeliveryBadge, RiskBadge } from '../components/Badges'
import {
  ShoppingCart, DollarSign, TrendingUp, AlertTriangle,
  Users, Clock, XCircle, ShieldAlert, Truck, Package,
} from 'lucide-react'
import {
  AreaChart, Area,
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts'

// ─── Formatters ──────────────────────────────────────────────────────────────
const fmt  = n => n != null ? Number(n).toLocaleString('es-EC', { maximumFractionDigits: 0 }) : '—'
const fmtM = n => n != null ? `$${Number(n).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'
const fmtP = n => n != null ? `${Number(n).toFixed(1)}%` : '—'
const fmtDate = d => {
  if (!d) return '—'
  const dt = new Date(d)
  return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()}`
}

const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

const COLORS = ['#09de7c','#3b82f6','#f59e0b','#ef4444','#a855f7','#ec4899','#06b6d4','#84cc16','#f97316','#14b8a6']

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-xs shadow-xl min-w-[140px]">
      <p className="font-semibold text-gray-200 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
          <span>{p.name}</span>
          <span className="font-bold">{typeof p.value === 'number' && p.value > 1000 ? fmtM(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  )
}

// ─── Shipping mode badge colors ───────────────────────────────────────────────
const MODE_COLOR = {
  'Standard Class': '#3b82f6',
  'First Class':    '#09de7c',
  'Second Class':   '#f59e0b',
  'Same Day':       '#a855f7',
  'UNKNOWN':        '#6b7280',
}

export default function Dashboard() {
  const [exec,    setExec]    = useState(null)
  const [ship,    setShip]    = useState([])
  const [cats,    setCats]    = useState([])
  const [trend,   setTrend]   = useState([])
  const [markets, setMarkets] = useState([])
  const [recent,  setRecent]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetchExecutiveDashboard(),
      fetchShippingPerformance(),
      fetchSalesByCategory(),
      fetchMonthlyTrend(),
      fetchKpiByMarket(),
      fetchOrders({ page: 1, limit: 6 }),
    ]).then(([e, s, c, t, m, o]) => {
      setExec(e)
      setShip(s)
      setCats(c.slice(0, 10))
      setTrend(
        t.map(r => ({
          label: `${MONTH_NAMES[(r.order_month ?? 1) - 1]} ${r.order_year}`,
          Órdenes: Number(r.total_orders),
          Ventas: Number(r.total_sales),
          'Riesgo %': Number(r.late_delivery_pct),
        }))
      )
      setMarkets(m)
      setRecent(o.data || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <>
      <Topbar title="Dashboard" subtitle="Resumen ejecutivo de operaciones" />
      <main className="p-6 flex-1 flex items-center justify-center"><Spinner /></main>
    </>
  )

  // Top 5 categories for horizontal bar
  const topCats = [...cats].sort((a, b) => b.total_sales - a.total_sales).slice(0, 8)

  // Pie data from markets
  const mktPie = markets.slice(0, 8).map(m => ({ name: m.order_region, value: Number(m.total_orders) }))

  // Shipping performance bars
  const shipData = ship.map(s => ({
    mode: s.shipping_mode?.replace(' Class','') ?? '?',
    'Riesgo tardío %': Number(s.late_delivery_pct),
    'Canceladas %':    Number(s.cancel_rate_pct),
    'Demora prom (días)': Number(s.avg_delay_days),
  }))

  return (
    <>
      <Topbar title="Dashboard" subtitle="Resumen ejecutivo de operaciones" />
      <main className="p-6 space-y-6 flex-1">

        {/* ── KPI Row 1: Volumen y revenue ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard title="Total Órdenes"    value={fmt(exec?.total_orders)}      icon={ShoppingCart} color="brand"  subtitle="Histórico" />
          <KPICard title="Clientes únicos"  value={fmt(exec?.total_customers)}   icon={Users}        color="blue"   subtitle="Clientes activos" />
          <KPICard title="Ventas Totales"   value={fmtM(exec?.total_revenue)}    icon={DollarSign}   color="brand"  subtitle="Ingresos acumulados" />
          <KPICard title="Profit Total"     value={fmtM(exec?.total_profit)}     icon={TrendingUp}   color="purple" subtitle="Ganancias netas" />
          <KPICard title="Margen Promedio"  value={fmtP(exec?.avg_margin_pct)}   icon={TrendingUp}   color="blue"   subtitle="Profit margin %" />
          <KPICard title="Órdenes en Riesgo" value={`${fmtP(exec?.late_delivery_rate_pct)}`} icon={AlertTriangle} color="red" subtitle="Entrega tardía" />
        </div>

        {/* ── KPI Row 2: Operaciones ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <KPICard title="Días prom. envío"  value={exec?.avg_shipping_days != null ? `${Number(exec.avg_shipping_days).toFixed(1)} días` : '—'} icon={Clock}       color="brand"  subtitle="Tiempo logístico" />
          <KPICard title="Canceladas"         value={fmt(exec?.canceled_orders)}        icon={XCircle}     color="red"    subtitle="Órdenes canceladas" />
          <KPICard title="Fraude detectado"   value={fmt(exec?.fraud_suspected_orders)} icon={ShieldAlert} color="purple" subtitle="Sospecha de fraude" />
          <KPICard title="Productos activos"  value={fmt(exec?.active_products)}        icon={Package}     color="blue"   subtitle="SKUs en catálogo" />
        </div>

        {/* ── Charts Row 1: Tendencia mensual ── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Area chart ventas mensuales */}
          <div className="card p-5 xl:col-span-2">
            <h2 className="text-sm font-semibold text-white mb-4">Tendencia de Ventas Mensual</h2>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trend} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#09de7c" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#09de7c" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis yAxisId="left"  tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} />
                <Area yAxisId="left"  type="monotone" dataKey="Ventas"   stroke="#09de7c" fill="url(#gSales)"  strokeWidth={2} dot={false} />
                <Area yAxisId="right" type="monotone" dataKey="Órdenes"  stroke="#3b82f6" fill="url(#gOrders)" strokeWidth={2} dot={false} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie mercados */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Órdenes por Región</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={mktPie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {mktPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<Tip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Charts Row 2: Shipping + Top Categorías ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Shipping performance */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Truck size={15} className="text-brand-400" />
              <h2 className="text-sm font-semibold text-white">Rendimiento por Modo de Envío</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-800">
                    {['Modo','Órdenes','Riesgo %','Canceladas %','Demora prom.'].map(h => (
                      <th key={h} className="text-left text-gray-500 font-semibold uppercase tracking-wide py-2 pr-4 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ship.map(s => (
                    <tr key={s.shipping_mode} className="border-b border-gray-800/40 hover:bg-gray-800/30">
                      <td className="py-2.5 pr-4">
                        <span className="font-medium" style={{ color: MODE_COLOR[s.shipping_mode] ?? '#9ca3af' }}>
                          {s.shipping_mode}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-gray-300">{fmt(s.total_orders)}</td>
                      <td className="py-2.5 pr-4">
                        <span className={`font-bold ${Number(s.late_delivery_pct) > 50 ? 'text-red-400' : Number(s.late_delivery_pct) > 30 ? 'text-yellow-400' : 'text-brand-400'}`}>
                          {fmtP(s.late_delivery_pct)}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-gray-400">{fmtP(s.cancel_rate_pct)}</td>
                      <td className="py-2.5 text-gray-400">{s.avg_delay_days != null ? `${Number(s.avg_delay_days).toFixed(1)} d` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Riesgo % bar visual */}
            <div className="mt-4 space-y-2">
              {shipData.map(s => (
                <div key={s.mode} className="flex items-center gap-3 text-xs">
                  <span className="w-20 text-gray-400 shrink-0">{s.mode}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(s['Riesgo tardío %'], 100)}%`,
                        background: s['Riesgo tardío %'] > 50 ? '#ef4444' : s['Riesgo tardío %'] > 30 ? '#f59e0b' : '#09de7c',
                      }}
                    />
                  </div>
                  <span className="w-10 text-right text-gray-500">{s['Riesgo tardío %'].toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top categorías */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Package size={15} className="text-brand-400" />
              <h2 className="text-sm font-semibold text-white">Top Categorías por Ventas</h2>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topCats} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="category_name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<Tip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="total_sales" name="Ventas" radius={[0, 6, 6, 0]}>
                  {topCats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Charts Row 3: KPIs por mercado ── */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-white mb-4">KPIs por Región / Mercado</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800">
                  {['Región','Órdenes','Clientes','Ventas Totales','Ticket Prom.','Riesgo %','Días envío'].map(h => (
                    <th key={h} className="text-left text-gray-500 font-semibold uppercase tracking-wide py-2 pr-5 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {markets.map((m, i) => (
                  <tr key={m.order_region} className={`border-b border-gray-800/40 hover:bg-gray-800/30 ${i % 2 ? 'bg-gray-900/20' : ''}`}>
                    <td className="py-2.5 pr-5 font-medium text-white">{m.order_region}</td>
                    <td className="py-2.5 pr-5 text-gray-300">{fmt(m.total_orders)}</td>
                    <td className="py-2.5 pr-5 text-gray-400">{fmt(m.unique_customers)}</td>
                    <td className="py-2.5 pr-5 font-semibold text-brand-400">{fmtM(m.total_sales)}</td>
                    <td className="py-2.5 pr-5 text-gray-300">{fmtM(m.avg_ticket)}</td>
                    <td className="py-2.5 pr-5">
                      <span className={`font-bold ${Number(m.late_delivery_pct) > 55 ? 'text-red-400' : Number(m.late_delivery_pct) > 40 ? 'text-yellow-400' : 'text-brand-400'}`}>
                        {fmtP(m.late_delivery_pct)}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-400">{m.avg_days_shipping != null ? `${Number(m.avg_days_shipping).toFixed(1)} d` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Órdenes recientes ── */}
        {recent.length > 0 && (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="font-semibold text-white text-sm">Órdenes Recientes</h2>
              <a href="/orders" className="text-xs text-brand-400 hover:text-brand-300 font-medium transition">Ver todas →</a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    {['ID','Fecha','País','Estado Entrega','Riesgo','Ventas'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o, i) => (
                    <tr key={o.order_id} className={`border-b border-gray-800/50 hover:bg-gray-800/40 transition ${i % 2 ? 'bg-gray-900/30' : ''}`}>
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">#{o.order_id}</td>
                      <td className="px-4 py-3 text-gray-300">{fmtDate(o.order_date)}</td>
                      <td className="px-4 py-3 text-gray-300">{o.order_country || '—'}</td>
                      <td className="px-4 py-3"><DeliveryBadge status={o.delivery_status} /></td>
                      <td className="px-4 py-3"><RiskBadge risk={o.late_delivery_risk} /></td>
                      <td className="px-4 py-3 font-semibold text-white">{fmtM(o.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </>
  )
}
