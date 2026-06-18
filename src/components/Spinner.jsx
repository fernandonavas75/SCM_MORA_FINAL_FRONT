export default function Spinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-20 ${className}`}>
      <div className="w-8 h-8 rounded-full border-2 border-gray-700 border-t-brand-500 animate-spin" />
    </div>
  )
}
