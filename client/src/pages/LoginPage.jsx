import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, Eye, EyeOff, Loader2, PackageCheck, Route, Truck } from 'lucide-react'
import BrandMark from '../components/BrandMark.jsx'
import FormField from '../components/FormField.jsx'
import { getHomePath, useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { register as registerRequest } from '../services/api.js'
import { buttonVariants, inputClass } from '../utils/styles.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MIN_PASSWORD_LENGTH = 6

function validate({ name, email, password }, mode) {
  const errors = {}
  if (mode === 'register' && !name.trim()) errors.name = 'Enter your full name.'
  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address, like name@example.com.'
  if (!password) errors.password = 'Enter your password.'
  else if (mode === 'register' && password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  return errors
}

const HIGHLIGHTS = [
  { icon: PackageCheck, text: 'Book parcels from any operational hub with an instant price estimate.' },
  { icon: Route, text: 'Follow every shipment from booking to doorstep.' },
  { icon: Truck, text: 'Delivery agents update status as parcels move.' },
]

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '', phone: '' })
  const [touched, setTouched] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  if (token) return <Navigate to={getHomePath(role)} replace />

  const isRegister = mode === 'register'
  const errors = validate(values, mode)
  const visibleError = (field) => (touched[field] ? errors[field] : undefined)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setServerError('')
  }

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setTouched({})
    setServerError('')
    setShowPassword(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setTouched({ name: true, email: true, password: true })
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setServerError('')
    let accountCreated = false
    try {
      if (isRegister) {
        await registerRequest({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          phone: values.phone.trim(),
        })
        accountCreated = true
      }
      const session = await login(values.email.trim(), values.password)
      if (accountCreated) notify({ title: 'Account created', description: 'You are now signed in.' })
      const from = location.state?.from
      navigate(from && from !== '/' ? from : getHomePath(session.role), { replace: true })
    } catch (error) {
      if (accountCreated) {
        // The account exists but the automatic sign-in failed: continue on the sign-in form.
        setMode('login')
        setTouched({})
        setServerError('Your account was created, but we could not sign you in automatically. Please sign in.')
        setSubmitting(false)
        return
      }
      setServerError(
        error.status === 401
          ? 'That email and password combination is incorrect. Please try again.'
          : error.status === 409
            ? 'An account with this email already exists. Try signing in instead.'
            : error.message,
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <BrandMark inverted />
        <div className="flex max-w-md flex-col gap-8">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-balance">
            Every parcel, booked and tracked in one place.
          </h2>
          <ul className="flex flex-col gap-5">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-1.5 text-primary-foreground/85">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-primary-foreground/60">SwiftParcel Courier Services</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {isRegister ? 'Create your account' : 'Sign in'}
            </h1>
            <p className="text-sm text-muted">
              {isRegister
                ? 'Register as a customer to book and track parcels.'
                : 'Welcome back. Sign in to book and track your parcels.'}
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-danger/25 bg-danger-soft p-3 text-sm text-foreground"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {isRegister && (
              <>
                <FormField id="name" label="Full name" error={visibleError('name')} required>
                  {(fieldProps) => (
                    <input
                      {...fieldProps}
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                      disabled={submitting}
                      className={inputClass}
                    />
                  )}
                </FormField>
                <FormField id="phone" label="Phone number" hint="Optional.">
                  {(fieldProps) => (
                    <input
                      {...fieldProps}
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={values.phone}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass}
                    />
                  )}
                </FormField>
              </>
            )}

            <FormField id="email" label="Email address" error={visibleError('email')} required>
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                  disabled={submitting}
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField
              id="password"
              label="Password"
              error={visibleError('password')}
              hint={isRegister ? `At least ${MIN_PASSWORD_LENGTH} characters.` : undefined}
              required
            >
              {(fieldProps) => (
                <div className="relative">
                  <input
                    {...fieldProps}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                    disabled={submitting}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                    <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                  </button>
                </div>
              )}
            </FormField>

            <button type="submit" disabled={submitting} className={`${buttonVariants.primary} w-full`}>
              {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {submitting
                ? isRegister
                  ? 'Creating account…'
                  : 'Signing in…'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-muted">
            {isRegister ? 'Already have an account? ' : 'New to SwiftParcel? '}
            <button
              type="button"
              onClick={switchMode}
              disabled={submitting}
              className="inline-flex min-h-11 items-center rounded font-semibold text-primary underline-offset-4 hover:underline"
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}
