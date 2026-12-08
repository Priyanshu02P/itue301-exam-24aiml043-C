import { Loader2 } from 'lucide-react'
import { cardClass } from '../utils/styles.js'

function SkeletonCard() {
  return (
    <div className={`${cardClass} flex flex-col`} aria-hidden="true">
      <div className="flex items-start justify-between border-b border-dashed border-border-strong p-4">
        <div className="flex flex-col gap-2">
          <div className="h-3 w-16 animate-pulse rounded bg-border" />
          <div className="h-4 w-36 animate-pulse rounded bg-border" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded-full bg-border" />
      </div>
      <div className="flex flex-col gap-4 p-4">
        <div className="h-4 w-32 animate-pulse rounded bg-border" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-8 animate-pulse rounded bg-border" />
          <div className="h-8 animate-pulse rounded bg-border" />
          <div className="h-8 animate-pulse rounded bg-border" />
        </div>
      </div>
    </div>
  )
}

export default function LoadingState({ label = 'Loading…', variant = 'inline', count = 6 }) {
  if (variant === 'cards') {
    return (
      <div role="status" aria-live="polite">
        <span className="sr-only">{label}</span>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }, (_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-16 text-muted">
      <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}
