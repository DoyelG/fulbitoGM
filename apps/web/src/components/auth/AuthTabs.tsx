'use client'

type AuthTab<T extends string> = { id: T; label: string }

type Props<T extends string> = {
  tabs: [AuthTab<T>, AuthTab<T>]
  value: T
  onChange: (id: T) => void
  label: string
}

const CURVE_SIZE = 'h-4 w-4'
export default function AuthTabs<T extends string>({ tabs, value, onChange, label }: Props<T>) {
  const isSecondActive = tabs[1].id === value

  return (
    <div role="group" aria-label={label} className="relative grid grid-cols-2">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-t-2xl bg-white transition-transform duration-200 ease-out motion-reduce:transition-none ${isSecondActive ? 'translate-x-full' : ''}`}
      >
        <span
          className={`absolute bottom-0 -left-4 ${CURVE_SIZE} bg-[radial-gradient(circle_at_top_left,transparent_16px,white_16px)]`}
        />
        <span
          className={`absolute -right-4 bottom-0 ${CURVE_SIZE} bg-[radial-gradient(circle_at_top_right,transparent_16px,white_16px)]`}
        />
      </span>
      {tabs.map((tab) => {
        const isActive = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative z-10 min-h-12 px-4 py-3 text-sm font-semibold transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none focus-visible:ring-inset ${isActive ? 'text-primary' : 'text-white/85 hover:text-white'}`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
