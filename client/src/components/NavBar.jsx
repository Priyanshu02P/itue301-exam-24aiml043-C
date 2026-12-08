import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import BrandMark from './BrandMark.jsx'
import Sidebar from './Sidebar.jsx'
import { getHomePath, useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { ROLE_LABELS, getNavigation } from '../utils/navigation.js'
import { buttonVariants } from '../utils/styles.js'

export default function Navbar() {
  const { customer, role, logout } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = getNavigation(role)
  const displayName = customer?.name || customer?.email || 'Signed in'

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/', { replace: true })
    notify({ title: 'Signed out', description: 'You have been signed out of SwiftParcel.' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to={getHomePath(role)} className="rounded-lg">
            <BrandMark />
            <span className="sr-only">SwiftParcel home</span>
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-soft text-primary'
                          : 'text-muted hover:bg-surface-muted hover:text-foreground'
                      }`
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <div className="flex flex-col items-end leading-tight">
            <span className="max-w-48 truncate text-sm font-semibold text-foreground">{displayName}</span>
            <span className="text-xs text-muted">{ROLE_LABELS[role] ?? 'Customer'}</span>
          </div>
          <button type="button" onClick={handleLogout} className={`${buttonVariants.secondary} h-9`}>
            <LogOut className="size-4" aria-hidden="true" />
            Logout
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-surface-muted md:hidden"
        >
          <Menu className="size-6" aria-hidden="true" />
          <span className="sr-only">Open navigation menu</span>
        </button>
      </div>

      <Sidebar
        open={menuOpen}
        links={links}
        displayName={displayName}
        roleLabel={ROLE_LABELS[role] ?? 'Customer'}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogout}
      />
    </header>
  )
}
