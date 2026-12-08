import { Package } from 'lucide-react'

export default function BrandMark({ inverted = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`flex size-9 items-center justify-center rounded-lg ${
          inverted ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground'
        }`}
      >
        <Package className="size-5" aria-hidden="true" />
      </span>
      <span className={`text-lg font-bold tracking-tight ${inverted ? 'text-primary-foreground' : 'text-foreground'}`}>
        SwiftParcel
      </span>
    </span>
  )
}
