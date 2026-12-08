import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PackageOpen, PackagePlus, SearchX } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import ParcelCard from '../components/ParcelCard.jsx'
import LoadingState from '../components/LoadingState.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { cancelParcel, getMyParcels } from '../services/api.js'
import { PARCEL_STATUSES, getStatusLabel } from '../utils/status.js'
import { buttonVariants, inputClass } from '../utils/styles.js'

const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function formatDate(value) {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? dateFormatter.format(date) : undefined
}

function getOriginLabel(origin) {
  if (origin && typeof origin === 'object') return [origin.name, origin.city].filter(Boolean).join(', ')
  return undefined
}

export default function MyParcelsPage() {
  const { token, logout } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [statusFilter, setStatusFilter] = useState('all')
  const [pendingCancel, setPendingCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const handleUnauthorized = useCallback(() => {
    logout()
    navigate('/', { replace: true })
  }, [logout, navigate])

  useEffect(() => {
    const controller = new AbortController()
    getMyParcels(token, { signal: controller.signal })
      .then(setParcels)
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 401) return handleUnauthorized()
        setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [token, reloadKey, handleUnauthorized])

  const retry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  const statusCounts = parcels.reduce((counts, parcel) => {
    counts[parcel.status] = (counts[parcel.status] ?? 0) + 1
    return counts
  }, {})
  const visibleParcels = statusFilter === 'all' ? parcels : parcels.filter((parcel) => parcel.status === statusFilter)

  const requestCancel = (trackingId) => {
    setPendingCancel(parcels.find((parcel) => parcel.trackingId === trackingId) ?? null)
  }

  const confirmCancel = async () => {
    if (!pendingCancel) return
    setCancelling(true)
    try {
      const updated = await cancelParcel(token, pendingCancel._id)
      setParcels((current) =>
        current.map((parcel) =>
          parcel._id === pendingCancel._id
            ? { ...parcel, ...(updated && typeof updated === 'object' ? updated : {}), status: updated?.status ?? 'cancelled', originHubId: parcel.originHubId }
            : parcel,
        ),
      )
      notify({ title: 'Parcel cancelled', description: `${pendingCancel.trackingId} will not be collected.` })
      setPendingCancel(null)
    } catch (err) {
      if (err.status === 401) return handleUnauthorized()
      notify({ tone: 'error', title: 'Could not cancel parcel', description: err.message })
    } finally {
      setCancelling(false)
    }
  }

  const bookLink = (
    <Link to="/book" className={buttonVariants.primary}>
      <PackagePlus className="size-4" aria-hidden="true" />
      Book a parcel
    </Link>
  )

  let content
  if (loading) {
    content = <LoadingState variant="cards" label="Loading your parcels…" />
  } else if (error) {
    content = <ErrorState title="We couldn't load your parcels" message={error} onRetry={retry} />
  } else if (parcels.length === 0) {
    content = (
      <EmptyState
        icon={PackageOpen}
        title="No parcels yet"
        description="When you book a parcel it will show up here so you can follow its journey."
        action={bookLink}
      />
    )
  } else if (visibleParcels.length === 0) {
    content = (
      <EmptyState
        icon={SearchX}
        title={`No ${getStatusLabel(statusFilter).toLowerCase()} parcels`}
        description="Try a different status to see more of your shipments."
        action={
          <button type="button" onClick={() => setStatusFilter('all')} className={buttonVariants.secondary}>
            Show all parcels
          </button>
        }
      />
    )
  } else {
    content = (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleParcels.map((parcel) => (
          <li key={parcel._id ?? parcel.trackingId} className="flex">
            <div className="flex w-full flex-col [&>article]:flex-1">
              <ParcelCard
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={requestCancel}
                originLabel={getOriginLabel(parcel.originHubId)}
                bookedOn={formatDate(parcel.createdAt)}
                isCancelling={cancelling && pendingCancel?._id === parcel._id}
              />
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Shipments"
        title="My parcels"
        description={
          loading || error
            ? 'Track and manage every parcel you have booked.'
            : `${parcels.length} parcel${parcels.length === 1 ? '' : 's'} booked. Parcels can be cancelled until they leave the hub.`
        }
        actions={
          <>
            {parcels.length > 0 && (
              <div className="flex flex-col gap-1">
                <label htmlFor="status-filter" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={`${inputClass} sm:w-52`}
                >
                  <option value="all">All statuses ({parcels.length})</option>
                  {PARCEL_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {getStatusLabel(status)} ({statusCounts[status] ?? 0})
                    </option>
                  ))}
                </select>
              </div>
            )}
            {parcels.length > 0 && bookLink}
          </>
        }
      />

      {content}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        tone="danger"
        title="Cancel this parcel?"
        description={
          pendingCancel
            ? `Parcel ${pendingCancel.trackingId} to ${pendingCancel.destinationCity} will be cancelled. This cannot be undone.`
            : undefined
        }
        confirmLabel={cancelling ? 'Cancelling…' : 'Cancel parcel'}
        cancelLabel="Keep parcel"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  )
}
