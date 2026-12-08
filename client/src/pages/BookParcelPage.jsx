import { useState } from 'react'
import { AlertTriangle, Loader2, Timer, Zap } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import FormField from '../components/FormField.jsx'
import ErrorState from '../components/ErrorState.jsx'
import BookingConfirmation from '../components/BookingConfirmation.jsx'
import useHubs from '../hooks/useHubs.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { bookParcel } from '../services/api.js'
import { CITIES, findCity } from '../utils/cities.js'
import {
  BASE_CHARGE,
  EXPRESS_MULTIPLIER,
  MAX_WEIGHT_KG,
  MIN_WEIGHT_KG,
  PER_KG_CHARGE,
  formatRupees,
  getChargeBreakdown,
  isValidWeight,
} from '../utils/charge.js'
import { buttonVariants, cardClass, inputClass } from '../utils/styles.js'

const EMPTY_FORM = { originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' }

const SERVICE_OPTIONS = [
  { value: 'standard', label: 'Standard', description: 'Economical delivery', icon: Timer },
  { value: 'express', label: 'Express', description: `Priority handling · ${EXPRESS_MULTIPLIER}× rate`, icon: Zap },
]

function validate(form) {
  const errors = {}
  const weight = Number(form.weightKg)
  if (!form.originHubId) errors.originHubId = 'Choose the hub you will drop the parcel at.'
  if (!form.destinationCity.trim()) errors.destinationCity = 'Enter the destination city.'
  else if (!findCity(form.destinationCity)) errors.destinationCity = 'Choose one of the supported cities from the list.'
  if (form.weightKg === '') errors.weightKg = 'Enter the parcel weight.'
  else if (!isValidWeight(weight))
    errors.weightKg = `Weight must be between ${MIN_WEIGHT_KG} kg and ${MAX_WEIGHT_KG} kg.`
  return errors
}

export default function BookParcelPage() {
  const { token } = useAuth()
  const { notify } = useToast()
  const { hubs, loading: hubsLoading, error: hubsError, retry: retryHubs } = useHubs()
  const [form, setForm] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookedParcel, setBookedParcel] = useState(null)

  const errors = validate(form)
  const isValid = Object.keys(errors).length === 0
  const visibleError = (field) => (touched[field] ? errors[field] : undefined)

  // Live estimate is derived during render, never stored in state.
  const weight = Number(form.weightKg)
  const estimate = errors.weightKg ? null : getChargeBreakdown(weight, form.serviceType)

  const operationalHubs = hubs.filter((hub) => hub.isOperational)
  const closedHubCount = hubs.length - operationalHubs.length
  const selectedHub = hubs.find((hub) => hub._id === form.originHubId)

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setSubmitError('')
  }
  const markTouched = (field) => setTouched((current) => ({ ...current, [field]: true }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setTouched({ originHubId: true, destinationCity: true, weightKg: true })
    if (!isValid) return

    setSubmitting(true)
    setSubmitError('')
    try {
      const parcel = await bookParcel(token, {
        originHubId: form.originHubId,
        destinationCity: findCity(form.destinationCity),
        weightKg: weight,
        serviceType: form.serviceType,
      })
      setBookedParcel({ ...parcel, originLabel: selectedHub ? `${selectedHub.name}, ${selectedHub.city}` : '' })
      notify({ title: 'Parcel booked', description: `Tracking ID ${parcel?.trackingId ?? ''}`.trim() })
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleBookAnother = () => {
    setForm(EMPTY_FORM)
    setTouched({})
    setBookedParcel(null)
  }

  if (bookedParcel) {
    return <BookingConfirmation parcel={bookedParcel} onBookAnother={handleBookAnother} />
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="New shipment"
        title="Book a parcel"
        description="Choose a drop-off hub, tell us where it is going, and see the price update as you type."
      />

      {hubsError ? (
        <ErrorState title="We couldn't load hubs" message={hubsError} onRetry={retryHubs} />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="flex flex-col gap-6">
            <section aria-labelledby="route-heading" className={`${cardClass} flex flex-col gap-5 p-5 sm:p-6`}>
              <h2 id="route-heading" className="font-semibold text-foreground">
                Route
              </h2>
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  id="originHubId"
                  label="Origin hub"
                  required
                  error={visibleError('originHubId')}
                  hint={
                    hubsLoading
                      ? 'Loading hubs…'
                      : closedHubCount > 0
                        ? `${closedHubCount} hub${closedHubCount > 1 ? 's are' : ' is'} not operating and can't be selected.`
                        : undefined
                  }
                >
                  {(fieldProps) => (
                    <select
                      {...fieldProps}
                      value={form.originHubId}
                      onChange={(event) => updateField('originHubId', event.target.value)}
                      onBlur={() => markTouched('originHubId')}
                      disabled={hubsLoading || submitting}
                      className={inputClass}
                    >
                      <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
                      {hubs.map((hub) => (
                        <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                          {hub.name} — {hub.city}
                          {hub.isOperational ? '' : ' (Not operating)'}
                        </option>
                      ))}
                    </select>
                  )}
                </FormField>

                <FormField
                  id="destinationCity"
                  label="Destination city"
                  required
                  error={visibleError('destinationCity')}
                  hint={`We deliver to ${CITIES.length} cities. Start typing to search.`}
                >
                  {(fieldProps) => (
                    <input
                      {...fieldProps}
                      type="text"
                      list="supported-cities"
                      autoComplete="off"
                      placeholder="e.g. Pune"
                      maxLength={60}
                      value={form.destinationCity}
                      onChange={(event) => updateField('destinationCity', event.target.value)}
                      onBlur={() => markTouched('destinationCity')}
                      disabled={submitting}
                      className={inputClass}
                    />
                  )}
                </FormField>
                <datalist id="supported-cities">
                  {CITIES.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
              {!hubsLoading && hubs.length > 0 && operationalHubs.length === 0 && (
                <p className="flex items-center gap-2 rounded-lg bg-warning-soft p-3 text-sm text-warning">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  No hubs are operating right now. Please check back later.
                </p>
              )}
            </section>

            <section aria-labelledby="parcel-heading" className={`${cardClass} flex flex-col gap-5 p-5 sm:p-6`}>
              <h2 id="parcel-heading" className="font-semibold text-foreground">
                Parcel details
              </h2>
              <FormField
                id="weightKg"
                label="Weight (kg)"
                required
                error={visibleError('weightKg')}
                hint={`Between ${MIN_WEIGHT_KG} and ${MAX_WEIGHT_KG} kg.`}
              >
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    type="number"
                    inputMode="decimal"
                    min={MIN_WEIGHT_KG}
                    max={MAX_WEIGHT_KG}
                    step="0.1"
                    placeholder="0.0"
                    value={form.weightKg}
                    onChange={(event) => updateField('weightKg', event.target.value)}
                    onBlur={() => markTouched('weightKg')}
                    disabled={submitting}
                    className={`${inputClass} md:max-w-48`}
                  />
                )}
              </FormField>

              <fieldset className="flex flex-col gap-2" disabled={submitting}>
                <legend className="pb-1.5 text-sm font-medium text-foreground">Service type</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {SERVICE_OPTIONS.map(({ value, label, description, icon: Icon }) => {
                    const selected = form.serviceType === value
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                          selected ? 'border-primary bg-primary-soft' : 'border-border-strong hover:bg-surface-muted'
                        }`}
                      >
                        <input
                          type="radio"
                          name="serviceType"
                          value={value}
                          checked={selected}
                          onChange={() => updateField('serviceType', value)}
                          className="sr-only"
                        />
                        <span
                          className={`flex size-9 items-center justify-center rounded-lg ${
                            selected ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-muted'
                          }`}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <span className="flex flex-col leading-tight">
                          <span className="font-semibold text-foreground">{label}</span>
                          <span className="text-xs text-muted">{description}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </section>
          </div>

          <aside aria-labelledby="estimate-heading" className={`${cardClass} flex flex-col lg:sticky lg:top-24`}>
            <div className="flex flex-col gap-1 border-b border-dashed border-border-strong p-5 sm:p-6">
              <h2 id="estimate-heading" className="text-sm font-medium text-muted">
                Estimated charge
              </h2>
              <p className="text-4xl font-bold tracking-tight text-foreground" aria-live="polite">
                {estimate ? formatRupees(estimate.total) : '—'}
              </p>
              {!estimate && <p className="text-xs text-muted">Enter a valid weight to see your price.</p>}
            </div>

            <dl className="flex flex-col gap-2.5 p-5 text-sm sm:p-6">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Base charge</dt>
                <dd className="font-medium text-foreground">{formatRupees(BASE_CHARGE)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  Weight ({formatRupees(PER_KG_CHARGE)}/kg{estimate ? ` × ${weight}` : ''})
                </dt>
                <dd className="font-medium text-foreground">{estimate ? formatRupees(estimate.weightCharge) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Service multiplier</dt>
                <dd className="font-medium text-foreground">{form.serviceType === 'express' ? `${EXPRESS_MULTIPLIER}×` : '1×'}</dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 border-t border-border p-5 sm:p-6">
              {submitError && (
                <p role="alert" className="flex items-start gap-2 rounded-lg bg-danger-soft p-3 text-sm text-foreground">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
                  {submitError}
                </p>
              )}
              <button
                type="submit"
                disabled={!isValid || submitting || hubsLoading}
                className={`${buttonVariants.primary} w-full`}
              >
                {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Booking parcel…' : 'Book parcel'}
              </button>
              {!isValid && !submitting && (
                <p className="text-center text-xs text-muted">Complete all required fields to book.</p>
              )}
              <p className="text-center text-xs text-muted">The final charge is confirmed by SwiftParcel at booking.</p>
            </div>
          </aside>
        </form>
      )}
    </div>
  )
}
