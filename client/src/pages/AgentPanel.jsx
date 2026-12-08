import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, ArrowRight, Check, Loader2, Warehouse } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import FormField from '../components/FormField.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { advanceParcelStatus, getHubs, toggleHub } from '../services/api.js'
import { STATUS_FLOW, getNextStatus, getStatusLabel } from '../utils/status.js'
import { buttonVariants, cardClass, inputClass } from '../utils/styles.js'

const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })

function StatusStepper({ current }) {
  const currentIndex = STATUS_FLOW.indexOf(current)
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Delivery status order">
      {STATUS_FLOW.map((status, index) => {
        const isCurrent = index === currentIndex
        const isDone = currentIndex !== -1 && index < currentIndex
        return (
          <li key={status} className="flex items-center gap-2">
            <span
              aria-current={isCurrent ? 'step' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isCurrent
                  ? 'bg-primary text-primary-foreground'
                  : isDone
                    ? 'bg-primary-soft text-primary'
                    : 'bg-surface-muted text-muted'
              }`}
            >
              {isDone && <Check className="size-3" aria-hidden="true" />}
              {getStatusLabel(status)}
            </span>
            {index < STATUS_FLOW.length - 1 && <ArrowRight className="size-3.5 text-muted" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}

// Agents only: move a parcel forward exactly one step (BR-04). The API has no "list all parcels"
// endpoint, so the agent enters a parcel ID once; after that the session list shows its status and
// offers the next step directly.
function StatusUpdater() {
  const { token } = useAuth()
  const { notify } = useToast()
  const [parcelId, setParcelId] = useState('')
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(null) // { id, label, nextStatus | null }
  const [submitting, setSubmitting] = useState(false)
  const [updates, setUpdates] = useState([])

  const trimmedId = parcelId.trim()
  const idError = trimmedId ? undefined : 'Enter the parcel ID to update.'

  const requestAdvance = (id, label, nextStatus = null) => {
    setError('')
    setPending({ id, label, nextStatus })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched(true)
    if (idError) return
    requestAdvance(trimmedId, trimmedId)
  }

  const confirmAdvance = async () => {
    if (!pending) return
    setSubmitting(true)
    try {
      const parcel = await advanceParcelStatus(token, pending.id)
      const entry = {
        id: pending.id,
        reference: parcel?.trackingId ?? pending.label,
        status: parcel?.status ?? pending.nextStatus,
        at: timeFormatter.format(new Date()),
      }
      setUpdates((current) => [entry, ...current.filter((item) => item.id !== entry.id)].slice(0, 10))
      notify({
        title: 'Status updated',
        description: `${entry.reference} is now ${getStatusLabel(entry.status).toLowerCase()}.`,
      })
      if (pending.id === trimmedId) {
        setParcelId('')
        setTouched(false)
      }
    } catch (err) {
      // Business-rule rejections (already delivered, cancelled, changed by someone else) show inline.
      setError(err.message)
    } finally {
      setSubmitting(false)
      setPending(null)
    }
  }

  const nextLabel = pending?.nextStatus ? getStatusLabel(pending.nextStatus) : 'the next status'

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <section aria-labelledby="update-heading" className={`${cardClass} flex flex-col gap-6 p-5 sm:p-6`}>
        <h2 id="update-heading" className="font-semibold text-foreground">
          Move a parcel forward
        </h2>

        <StatusStepper />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            id="parcelId"
            label="Parcel ID"
            required
            error={touched ? idError : undefined}
            hint="The parcel's system ID from your dispatch sheet. The parcel moves to its next status."
          >
            {(fieldProps) => (
              <input
                {...fieldProps}
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={parcelId}
                onChange={(event) => {
                  setParcelId(event.target.value)
                  setError('')
                }}
                onBlur={() => setTouched(true)}
                disabled={submitting}
                className={`${inputClass} font-mono md:max-w-md`}
              />
            )}
          </FormField>

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-lg bg-danger-soft p-3 text-sm text-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
              {error}
            </p>
          )}

          <div>
            <button
              type="submit"
              disabled={submitting || (touched && Boolean(idError))}
              className={`${buttonVariants.primary} w-full sm:w-auto`}
            >
              {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Updating…' : 'Advance to next status'}
            </button>
          </div>
        </form>
      </section>

      <section aria-labelledby="recent-heading" className={`${cardClass} flex flex-col`}>
        <h2 id="recent-heading" className="border-b border-border p-5 font-semibold text-foreground">
          Updated this session
        </h2>
        {updates.length === 0 ? (
          <p className="p-5 text-sm text-muted">Parcels you update will be listed here with their latest status.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {updates.map((update) => {
              const next = getNextStatus(update.status)
              return (
                <li key={update.id} className="flex flex-col gap-3 px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-mono text-sm font-semibold text-foreground">{update.reference}</span>
                      <span className="text-xs text-muted">{update.at}</span>
                    </div>
                    <StatusBadge status={update.status} />
                  </div>
                  {next ? (
                    <button
                      type="button"
                      onClick={() => requestAdvance(update.id, update.reference, next)}
                      disabled={submitting}
                      className={`${buttonVariants.secondary} h-9 w-full`}
                    >
                      Mark as {getStatusLabel(next).toLowerCase()}
                    </button>
                  ) : (
                    <p className="text-xs text-muted">Delivered — no further status changes.</p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.nextStatus ? `Mark as ${nextLabel.toLowerCase()}?` : 'Move to the next status?'}
        description={`Parcel ${pending?.label ?? ''} will move forward one step. Status changes can't be reversed.`}
        confirmLabel={submitting ? 'Updating…' : 'Confirm update'}
        loading={submitting}
        onConfirm={confirmAdvance}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}

// Agents and admins: open or close hubs (FR-02). Closed hubs cannot be chosen when booking (BR-02).
function HubManager() {
  const { token } = useAuth()
  const { notify } = useToast()
  const [hubs, setHubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingHub, setPendingHub] = useState(null)
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getHubs({ signal: controller.signal })
      .then(setHubs)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [reloadKey])

  const retry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const confirmToggle = async () => {
    if (!pendingHub) return
    setToggling(true)
    try {
      const updated = await toggleHub(token, pendingHub._id)
      setHubs((current) => current.map((hub) => (hub._id === pendingHub._id ? { ...hub, ...updated } : hub)))
      notify({
        title: updated?.isOperational ? 'Hub reopened' : 'Hub closed',
        description: `${pendingHub.name} is now ${updated?.isOperational ? 'operating' : 'not operating'}.`,
      })
    } catch (err) {
      notify({ tone: 'error', title: 'Could not update hub', description: err.message })
    } finally {
      setToggling(false)
      setPendingHub(null)
    }
  }

  let content
  if (loading) {
    content = <LoadingState label="Loading hubs…" />
  } else if (error) {
    content = <ErrorState title="We couldn't load hubs" message={error} onRetry={retry} />
  } else if (hubs.length === 0) {
    content = (
      <EmptyState icon={Warehouse} title="No hubs yet" description="Hubs will appear here once they are added to the system." />
    )
  } else {
    content = (
      <ul className={`${cardClass} flex flex-col divide-y divide-border`}>
        {hubs.map((hub) => (
          <li key={hub._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-semibold text-foreground">{hub.name}</span>
              <span className="text-sm text-muted">
                {hub.city} — PIN {hub.pincode}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                  hub.isOperational
                    ? 'bg-success-soft text-success ring-success/25'
                    : 'bg-status-cancelled-soft text-status-cancelled ring-status-cancelled/25'
                }`}
              >
                <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                {hub.isOperational ? 'Operating' : 'Not operating'}
              </span>
              <button
                type="button"
                onClick={() => setPendingHub(hub)}
                disabled={toggling}
                aria-label={`${hub.isOperational ? 'Close' : 'Reopen'} ${hub.name}, ${hub.city}`}
                className={hub.isOperational ? `${buttonVariants.dangerOutline} h-9 px-3` : `${buttonVariants.secondary} h-9 px-3`}
              >
                {hub.isOperational ? 'Close hub' : 'Reopen hub'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="hubs-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="hubs-heading" className="font-semibold text-foreground">
          Hubs
        </h2>
        <p className="text-sm text-muted">Customers can only book parcels from hubs that are operating.</p>
      </div>
      {content}
      <ConfirmDialog
        open={Boolean(pendingHub)}
        tone={pendingHub?.isOperational ? 'danger' : 'primary'}
        title={pendingHub?.isOperational ? 'Close this hub?' : 'Reopen this hub?'}
        description={
          pendingHub
            ? pendingHub.isOperational
              ? `${pendingHub.name} (${pendingHub.city}) will no longer accept new bookings.`
              : `${pendingHub.name} (${pendingHub.city}) will accept new bookings again.`
            : undefined
        }
        confirmLabel={toggling ? 'Updating…' : pendingHub?.isOperational ? 'Close hub' : 'Reopen hub'}
        cancelLabel="Keep as is"
        loading={toggling}
        onConfirm={confirmToggle}
        onCancel={() => setPendingHub(null)}
      />
    </section>
  )
}

export default function AgentPanel() {
  const { role } = useAuth()
  const isAgent = role === 'agent'

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={isAgent ? 'Delivery agent' : 'Administrator'}
        title={isAgent ? 'Agent workspace' : 'Hub management'}
        description={
          isAgent
            ? "Move parcels forward as they travel and open or close hubs. Status only advances in order — a parcel can't skip or go back."
            : 'Open or close hubs. Closed hubs cannot be chosen when customers book a parcel.'
        }
      />
      {isAgent && <StatusUpdater />}
      <HubManager />
    </div>
  )
}
