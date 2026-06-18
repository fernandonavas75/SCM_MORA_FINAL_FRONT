import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, limit, total, onPageChange }) {
  const totalPages = total ? Math.ceil(total / limit) : null
  const hasPrev = page > 1
  const hasNext = totalPages ? page < totalPages : true

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
      <p className="text-xs text-gray-500">
        Página <span className="font-semibold text-gray-300">{page}</span>
        {totalPages && (
          <> de <span className="font-semibold text-gray-300">{totalPages}</span></>
        )}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrev}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={14} /> Anterior
        </button>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Siguiente <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
