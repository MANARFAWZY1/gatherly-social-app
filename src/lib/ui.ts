/** Shared Tailwind class strings so every screen looks the same. */

export const card = 'rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40'

export const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-60'

export const btnPrimary = `${btnBase} bg-brand-600 text-white hover:bg-brand-700`

export const btnSecondary = `${btnBase} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`

export const btnGhost = `${btnBase} px-3 py-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700`

export const btnDanger = `${btnBase} bg-rose-600 text-white hover:bg-rose-700`

export const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100'

export const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-700'

export const errorText = 'mt-1.5 text-xs font-medium text-rose-600'

export const pageTitle = 'text-2xl font-bold tracking-tight text-slate-900'
