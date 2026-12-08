import { Loader2, MapPin, Zap } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'
import { formatRupees } from '../utils/charge.js'
import { buttonVariants, cardClass } from '../utils/styles.js'

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originLabel,
  bookedOn,
  isCancelling = false,
}) {
  const isExpress = serviceType === 'express'

  return (
    <article className={`${cardClass} flex flex-col`} aria-label={`Parcel ${trackingId}`}>
      <div className="flex items-start justify-between gap-3 border-b border-dashed border-border-strong p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Tracking ID</span>
          <span className="truncate font-mono text-base font-semibold text-foreground">{trackingId}</span>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-muted">{originLabel ? `From ${originLabel} to` : 'Destination'}</span>
            <span className="truncate font-semibold text-foreground">{destinationCity}</span>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted">Weight</dt>
            <dd className="font-medium text-foreground">{weightKg} kg</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted">Service</dt>
            <dd className="flex flex-wrap items-center gap-1.5 font-medium capitalize text-foreground">
              {isExpress ? (
                <span className="inline-flex items-center gap-1 rounded bg-warning-soft px-1.5 py-0.5 text-xs font-bold tracking-wide text-warning">
                  <Zap className="size-3" aria-hidden="true" />
                  EXPRESS
                </span>
              ) : (
                serviceType
              )}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted">Charge</dt>
            <dd className="font-semibold text-foreground">{formatRupees(charge)}</dd>
          </div>
        </dl>
      </div>

      {(bookedOn || status === 'booked') && (
        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
          <span className="text-xs text-muted">{bookedOn ? `Booked ${bookedOn}` : ''}</span>
          {status === 'booked' && (
            <button
              type="button"
              onClick={() => onCancel(trackingId)}
              disabled={isCancelling}
              className={`${buttonVariants.dangerOutline} h-9 px-3`}
            >
              {isCancelling && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isCancelling ? 'Cancelling…' : 'Cancel'}
            </button>
          )}
        </div>
      )}
    </article>
  )
}
