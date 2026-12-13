import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Modal({
  open,
  onClose,
  title,
  desc,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: string
  desc?: string
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'fade-up relative w-full overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_24px_80px_-24px_rgba(11,18,32,0.35)]',
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h3 className="text-[17px] font-extrabold tracking-tight text-ink-900">{title}</h3>
            {desc && <p className="mt-1 text-[13px] text-ink-400">{desc}</p>}
          </div>
          <button
            onClick={onClose}
            className="-mr-2 -mt-1 rounded-md p-1.5 text-ink-300 transition-colors hover:bg-line-soft hover:text-ink-700"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>
        {children && <div className="max-h-[60vh] overflow-y-auto px-6 py-5">{children}</div>}
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-line bg-canvas/50 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
