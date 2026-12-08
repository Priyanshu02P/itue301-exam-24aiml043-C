import { STATUS_COLOURS, getStatusLabel } from '../utils/status.js'

export default function StatusBadge({ status }) {
  const colourClass = STATUS_COLOURS[status] ?? STATUS_COLOURS.cancelled
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${colourClass}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {getStatusLabel(status)}
    </span>
  )
}
