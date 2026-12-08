export const inputClass =
  'h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-base text-foreground placeholder:text-muted/70 transition-colors hover:border-muted focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted aria-invalid:border-danger sm:text-sm'

const buttonBase =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55'

export const buttonVariants = {
  primary: `${buttonBase} bg-primary text-primary-foreground hover:bg-primary-hover`,
  secondary: `${buttonBase} border border-border-strong bg-surface text-foreground hover:bg-surface-muted`,
  danger: `${buttonBase} bg-danger text-primary-foreground hover:bg-danger/90`,
  ghost: `${buttonBase} text-muted hover:bg-surface-muted hover:text-foreground`,
  dangerOutline: `${buttonBase} border border-danger/30 bg-surface text-danger hover:bg-danger-soft`,
}

export const cardClass = 'rounded-card border border-border bg-surface'
