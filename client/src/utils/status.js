export const PARCEL_STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

// BR-04: status moves forward one step at a time; delivered and cancelled are terminal.
export const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

export const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

// Colour map: blue = booked, orange = in-transit, purple = out-for-delivery, green = delivered, grey = cancelled.
export const STATUS_COLOURS = {
  booked: 'bg-status-booked-soft text-status-booked ring-status-booked/25',
  'in-transit': 'bg-status-transit-soft text-status-transit ring-status-transit/25',
  'out-for-delivery': 'bg-status-out-soft text-status-out ring-status-out/25',
  delivered: 'bg-status-delivered-soft text-status-delivered ring-status-delivered/25',
  cancelled: 'bg-status-cancelled-soft text-status-cancelled ring-status-cancelled/25',
}

export function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? status ?? 'Unknown'
}

export function getNextStatus(status) {
  const index = STATUS_FLOW.indexOf(status)
  return index === -1 ? null : (STATUS_FLOW[index + 1] ?? null)
}
