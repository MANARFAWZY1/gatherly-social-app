import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200/70 py-5">
        <p className="text-center text-xs text-slate-400">
          Gatherly · built with React, TypeScript and the Route Posts API
        </p>
      </footer>
    </div>
  )
}
