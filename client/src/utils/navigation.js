import { ClipboardList, Package, PackagePlus, Warehouse } from 'lucide-react'

const CUSTOMER_LINKS = [
  { to: '/book', label: 'Book Parcel', icon: PackagePlus },
  { to: '/my-parcels', label: 'My Parcels', icon: Package },
]

const NAVIGATION_BY_ROLE = {
  customer: CUSTOMER_LINKS,
  agent: [{ to: '/agent', label: 'Agent Workspace', icon: ClipboardList }],
  // Admins may only manage hubs (docs/BUSINESS.md permission table).
  admin: [{ to: '/admin', label: 'Admin Panel', icon: ClipboardList }, { to: '/agent', label: 'Hub Management', icon: Warehouse }],
}

export function getNavigation(role) {
  return NAVIGATION_BY_ROLE[role] ?? CUSTOMER_LINKS
}

export const ROLE_LABELS = {
  customer: 'Customer',
  agent: 'Delivery agent',
  admin: 'Administrator',
}
