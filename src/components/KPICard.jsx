import { TrendingUp } from 'lucide-react'

export default function KPICard({ title, value, subtitle, icon: Icon, color = 'brand', trend }) {
  const colorMap = {
    brand:  { bg: 'from-brand-600/20 to-brand-800/10',  icon: 'bg-brand-600/20 text-brand-400',  border: 'border-brand-600/20' },
    red:    { bg: 'from-red-600/20 to-red-800/10',      icon: 'bg-red-600/20 text-red-400',      border: 'border-red-600/20' },
    blue:   { bg: 'from-blue-600/20 to-blue-800/10',    icon: 'bg-blue-600/20 text-blue-400',    border: 'border-blue-600/20' },
    purple: { bg: 'from-purple-600/20 to-purple-800/10',icon: 'bg-purple-600/20 text-purple-400',border: 'border-purple-600/20' },
  }
  const c = colorMap[color]
  return (
    <div className={`card p-6 bg-gradient-to-br ${c.bg} ${c.border} relative overflow-hidden`}>
      <div className="absolute inset-0 bg-gray-900/40" />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-10 h-10 rounded-xl ${c.icon} flex items-center justify-center`}>
            <Icon size={20} />
          </div>
          {trend != null && (
            <span className="flex items-center gap-1 text-xs font-medium text-brand-400">
              <TrendingUp size={12} /> {trend}
            </span>
          )}
        </div>
        <p className="text-3xl font-extrabold text-white tracking-tight">{value}</p>
        <p className="text-sm font-semibold text-gray-300 mt-1">{title}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
