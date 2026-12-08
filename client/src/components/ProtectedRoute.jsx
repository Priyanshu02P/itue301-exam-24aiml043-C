import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getHomePath, useAuth } from '../context/AuthContext.jsx'

// `roles` limits the route to those roles; anyone else is sent to their own home screen.
export default function ProtectedRoute({ roles, children }) {
  const { token, role } = useAuth()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to={getHomePath(role)} replace />
  }

  return children ?? <Outlet />
}
