import { AlertTriangle, RotateCw } from 'lucide-react'
import { buttonVariants } from '../utils/styles.js'

export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-danger/25 bg-danger-soft px-6 py-12 text-center"
    >
      <AlertTriangle className="size-8 text-danger" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {message && <p className="max-w-md text-sm text-pretty text-foreground/80">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${buttonVariants.secondary} mt-2`}>
          <RotateCw className="size-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  )
}
