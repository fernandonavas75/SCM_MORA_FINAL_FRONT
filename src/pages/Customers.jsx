import { useEffect, useState } from 'react'
import { fetchCustomers } from '../api/customers'
import Topbar from '../components/Topbar'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { MapPin, Briefcase } from 'lucide-react'

const SEGMENT_COLORS = {
  'Consumer':     'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  'Corporate':    'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  'Home Office':  'bg-orange-500/15 text-orange-400 border border-orange-500/30',
}

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchCustomers({ page, limit: 20 })
      .then(r => setCustomers(r.data || []))
      .finally(() => setLoading(false))
  }, [page])

  return (
    <>
      <Topbar title="Clientes" subtitle="Base de clientes registrados" />
      <main className="p-6 flex-1 space-y-4">
        <div className="card overflow-hidden">
          {loading ? (
            <Spinner />
          ) : customers.length === 0 ? (
            <div className="py-16 text-center text-gray-500 text-sm">No hay clientes disponibles.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      {['ID','Nombre','Segmento','Ciudad','País','Región'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c, i) => {
                      const segCls = SEGMENT_COLORS[c.segment] || 'bg-gray-500/15 text-gray-400 border border-gray-500/30'
                      const name = c.customer_fname && c.customer_lname
                        ? `${c.customer_fname} ${c.customer_lname}`
                        : c.customer_name || c.name || '—'
                      return (
                        <tr key={c.customer_id ?? c.id ?? i} className={`border-b border-gray-800/50 hover:bg-gray-800/30 transition ${i % 2 === 0 ? '' : 'bg-gray-900/20'}`}>
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">#{c.customer_id ?? c.id ?? '—'}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-gray-200 font-medium">{name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {c.segment ? (
                              <span className={`badge ${segCls}`}>
                                <Briefcase size={10} /> {c.segment}
                              </span>
                            ) : <span className="text-gray-600">—</span>}
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs">
                            <span className="flex items-center gap-1"><MapPin size={11} />{c.customer_city || c.city || '—'}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-300">{c.customer_country || c.country || '—'}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{c.customer_region || c.region || '—'}</td>
                        </tr>
                      )
                    })}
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
