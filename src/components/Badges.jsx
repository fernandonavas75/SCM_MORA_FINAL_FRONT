export function DeliveryBadge({ status }) {
  const map = {
    'Late delivery':      'bg-red-500/15 text-red-400 border border-red-500/30',
    'Advance shipping':   'bg-brand-500/15 text-brand-400 border border-brand-500/30',
    'Shipping on time':   'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    'Shipping canceled':  'bg-gray-500/15 text-gray-400 border border-gray-500/30',
  }
  const cls = map[status] || 'bg-gray-500/15 text-gray-400 border border-gray-500/30'
  return <span className={`badge ${cls}`}>{status || '—'}</span>
}

export function RiskBadge({ risk }) {
  if (risk === 1 || risk === '1' || risk === true) {
    return (
      <span className="badge bg-red-500/15 text-red-400 border border-red-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
        Riesgo alto
      </span>
    )
  }
  return (
    <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-brand-400 inline-block" />
      Sin riesgo
    </span>
  )
}

export function StatusBadge({ status }) {
  const map = {
    'COMPLETE':   'bg-brand-500/15 text-brand-400 border border-brand-500/30',
    'PENDING':    'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
    'CANCELED':   'bg-red-500/15 text-red-400 border border-red-500/30',
    'PROCESSING': 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    'CLOSED':     'bg-gray-500/15 text-gray-400 border border-gray-500/30',
    'ON_HOLD':    'bg-orange-500/15 text-orange-400 border border-orange-500/30',
    'SUSPECTED_FRAUD': 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
    'PAYMENT_REVIEW':  'bg-pink-500/15 text-pink-400 border border-pink-500/30',
  }
  const cls = map[status] || 'bg-gray-500/15 text-gray-400 border border-gray-500/30'
  return <span className={`badge ${cls}`}>{status || '—'}</span>
}
