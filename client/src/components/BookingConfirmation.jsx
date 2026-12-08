import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, CheckCircle2, Copy } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'
import { formatRupees } from '../utils/charge.js'
import { buttonVariants, cardClass } from '../utils/styles.js'

export default function BookingConfirmation({ parcel, onBookAnother }) {
  const headingRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(parcel.trackingId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const details = [
    { label: 'From', value: parcel.originLabel || '—' },
    { label: 'To', value: parcel.destinationCity },
    { label: 'Weight', value: `${parcel.weightKg} kg` },
    { label: 'Service', value: parcel.serviceType === 'express' ? 'Express' : 'Standard' },
    { label: 'Charge', value: formatRupees(parcel.charge) },
  ]

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Parcel booked
        </h1>
        <p className="text-sm text-muted">Keep your tracking ID handy — you will need it to follow this shipment.</p>
      </div>

      <section className={`${cardClass} overflow-hidden`} aria-label="Booking details">
        <div className="flex flex-col gap-3 border-b-2 border-dashed border-border-strong bg-primary-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Tracking ID</span>
            <span className="font-mono text-2xl font-semibold tracking-wide break-all text-foreground">
              {parcel.trackingId}
            </span>
          </div>
          <button type="button" onClick={handleCopy} className={`${buttonVariants.secondary} h-9 shrink-0`}>
            {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy ID'}
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3">
          {details.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-medium text-foreground">{value}</dd>
            </div>
          ))}
          <div className="flex flex-col items-start gap-1">
            <dt className="text-xs text-muted">Status</dt>
            <dd>
              <StatusBadge status={parcel.status ?? 'booked'} />
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/my-parcels" className={buttonVariants.primary}>
          View my parcels
        </Link>
        <button type="button" onClick={onBookAnother} className={buttonVariants.secondary}>
          Book another parcel
        </button>
      </div>
    </div>
  )
}
