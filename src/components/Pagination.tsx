import { btnSecondary } from '../lib/ui'

interface PaginationProps {
  page: number
  numberOfPages: number
  onChange: (page: number) => void
  disabled?: boolean
}

export function Pagination({ page, numberOfPages, onChange, disabled = false }: PaginationProps) {
  if (numberOfPages <= 1) return null

  return (
    <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Pagination">
      <button
        type="button"
        className={btnSecondary}
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        Previous
      </button>
      <span className="text-sm font-medium text-slate-500">
        Page {page} of {numberOfPages}
      </span>
      <button
        type="button"
        className={btnSecondary}
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= numberOfPages}
      >
        Next
      </button>
    </nav>
  )
}
