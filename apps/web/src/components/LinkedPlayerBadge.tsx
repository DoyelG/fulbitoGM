import { FiLink } from 'react-icons/fi'

export type LinkedPlayerBadgeProps = { caption: string; email: string }

export default function LinkedPlayerBadge({ caption, email }: LinkedPlayerBadgeProps) {
  return (
    <div className="flex w-full max-w-xs items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <FiLink aria-hidden className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-700">{caption}</p>
        <p className="break-all text-sm font-semibold text-gray-900">{email}</p>
      </div>
    </div>
  )
}
