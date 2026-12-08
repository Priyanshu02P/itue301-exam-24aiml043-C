import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoadingState from './components/LoadingState.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookParcelPage from './pages/BookParcelPage.jsx'
import MyParcelsPage from './pages/MyParcelsPage.jsx'

// Agents and admins are a small share of users, so their workspace is split into its own chunk.
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Only customers may book or list parcels (server returns 403 for other roles). */}
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['agent', 'admin']} />}>
          <Route
            path="/agent"
            element={
              <Suspense fallback={<LoadingState label="Loading agent tools…" />}>
                <AgentPanel />
              </Suspense>
            }
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
