import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Avatar } from './Avatar'
import { btnPrimary, btnSecondary } from '../lib/ui'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

export function Navbar() {
  const { user, signOut } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    notify('You are signed out.', 'info')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-sm font-bold text-white">G</span>
          <span className="text-lg font-bold tracking-tight text-slate-900">Gatherly</span>
        </Link>

        <nav className="ml-auto flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          {user ? (
            <>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
              <div className="ml-1 flex items-center gap-2 border-l border-slate-200 pl-2">
                <Link to="/profile" className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100" title={user.name}>
                  <Avatar name={user.name} src={user.photo} size="sm" />
                </Link>
                <button type="button" onClick={handleSignOut} className="text-sm font-semibold text-slate-500 hover:text-rose-600">
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <div className="ml-1 flex items-center gap-2 border-l border-slate-200 pl-3">
              <Link to="/login" className={btnSecondary}>
                Log in
              </Link>
              <Link to="/signup" className={btnPrimary}>
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
