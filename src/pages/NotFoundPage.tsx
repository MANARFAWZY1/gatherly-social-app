import { Link } from 'react-router-dom'
import { btnPrimary, card } from '../lib/ui'

export function NotFoundPage() {
  return (
    <div className={`${card} px-6 py-16 text-center`}>
      <p className="text-sm font-bold uppercase tracking-wide text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">This page does not exist</h1>
      <p className="mt-2 text-sm text-slate-500">The link may be broken, or the page may have moved.</p>
      <Link to="/" className={`${btnPrimary} mt-6`}>
        Back to the feed
      </Link>
    </div>
  )
}
