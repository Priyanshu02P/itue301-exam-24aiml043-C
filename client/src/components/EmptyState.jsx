import { cardClass } from '../utils/styles.js'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className={`${cardClass} flex flex-col items-center gap-3 px-6 py-14 text-center`}>
      {Icon && (
        <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Icon className="size-6" aria-hidden="true" />
        </div>
      )}
      <h2 className="text-lg font-semibold text-balance text-foreground">{title}</h2>
      {description && <p className="max-w-sm text-sm text-pretty text-muted">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  )
}
