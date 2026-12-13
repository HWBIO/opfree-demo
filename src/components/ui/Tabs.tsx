import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface TabItem {
  id: string
  label: string
  count?: number
}

export function Tabs({
  items,
  value,
  onChange,
  variant = 'underline',
  className,
}: {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  variant?: 'underline' | 'pill'
  className?: string
}) {
  if (variant === 'pill') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1 rounded-[10px] border border-line bg-white p-1',
          className,
        )}
      >
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => onChange(it.id)}
            className={cn(
              'rounded-[7px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors',
              value === it.id
                ? 'bg-brand-600 text-white'
                : 'text-ink-500 hover:bg-line-soft hover:text-ink-900',
            )}
          >
            {it.label}
            {it.count !== undefined && (
              <span
                className={cn(
                  'ml-1.5 text-[11px]',
                  value === it.id ? 'text-white/70' : 'text-ink-300',
                )}
              >
                {it.count}
              </span>
            )}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('flex items-center gap-6 border-b border-line', className)}>
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => onChange(it.id)}
          className={cn(
            'relative -mb-px pb-3 pt-1 text-[14px] font-semibold transition-colors',
            value === it.id
              ? 'text-ink-900'
              : 'text-ink-400 hover:text-ink-700',
          )}
        >
          {it.label}
          {it.count !== undefined && (
            <span className="ml-1.5 rounded-full bg-line-soft px-1.5 py-0.5 text-[11px] font-semibold text-ink-400">
              {it.count}
            </span>
          )}
          {value === it.id && (
            <span className="absolute -bottom-px left-0 right-0 h-[2px] rounded-full bg-ink-900" />
          )}
        </button>
      ))}
    </div>
  )
}

export function SegmentedControl({
  items,
  value,
  onChange,
  className,
}: {
  items: { id: string; label: ReactNode }[]
  value: string
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <div
      className={cn(
        'inline-flex w-full items-center rounded-[9px] bg-line-soft p-1',
        className,
      )}
    >
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => onChange(it.id)}
          className={cn(
            'flex-1 rounded-[7px] px-3 py-1.5 text-[13px] font-semibold transition-all',
            value === it.id
              ? 'bg-white text-ink-900 shadow-[0_1px_2px_rgba(11,18,32,0.08)]'
              : 'text-ink-400 hover:text-ink-700',
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}
