import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { LogOut, X } from 'lucide-react'
import BrandMark from './BrandMark.jsx'
import { buttonVariants } from '../utils/styles.js'

export default function Sidebar({ open, links, displayName, roleLabel, onClose, onLogout }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      id="mobile-navigation"
      aria-label="Navigation menu"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(85vw,20rem)] bg-surface p-0 text-foreground md:hidden"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <BrandMark />
          <button
            type="button"
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-lg hover:bg-surface-muted"
          >
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Close navigation menu</span>
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 p-3">
          <ul className="flex flex-col gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex h-12 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
                      isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-surface-muted'
                    }`
                  }
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 border-t border-border p-4">
          <div className="flex flex-col leading-tight">
            <span className="truncate text-sm font-semibold">{displayName}</span>
            <span className="text-xs text-muted">{roleLabel}</span>
          </div>
          <button type="button" onClick={onLogout} className={`${buttonVariants.secondary} w-full`}>
            <LogOut className="size-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
    </dialog>
  )
}
