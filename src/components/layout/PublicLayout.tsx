import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Headphones, MessageCircle, X } from 'lucide-react'
import { SiteFooter, SiteHeader } from './SiteHeader'
import { MemberBar, useMemberBarState } from '../shared/MemberBar'
import { BRAND } from '../../lib/mock'

function SupportWidget() {
  const [open, setOpen] = useState(false)
  return (
    <div className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      {open && (
        <div className="fade-up absolute bottom-0 right-[52px] w-64 rounded-[12px] border border-line bg-white p-4 shadow-[0_16px_48px_-16px_rgba(11,18,32,0.22)]">
          <div className="flex items-start justify-between">
            <p className="text-[13px] font-bold text-ink-900">在线支持</p>
            <button onClick={() => setOpen(false)} className="text-ink-300 hover:text-ink-700">
              <X size={14} />
            </button>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-ink-400">
            工作日 9:00–21:00 在线。订单争议、账户与结算问题都可以直接问。
          </p>
          <div className="mt-3 space-y-2">
            <a
              href={`mailto:${BRAND.email}`}
              className="flex items-center gap-2 rounded-[8px] border border-line px-3 py-2 text-[12px] font-semibold text-ink-700 hover:border-brand-200 hover:text-brand-700"
            >
              <MessageCircle size={13} /> {BRAND.email}
            </a>
            <p className="text-[11px] text-ink-300">平均响应 12 分钟 · 满意度 98.4%</p>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col items-center gap-1.5 rounded-l-[10px] bg-brand-600 px-2.5 py-4 text-white shadow-[0_8px_24px_-8px_rgba(2,42,103,0.35)] transition-colors hover:bg-brand-700"
      >
        <Headphones size={16} />
        <span className="text-[11px] font-bold leading-tight" style={{ writingMode: 'vertical-rl' }}>
          客服
        </span>
      </button>
    </div>
  )
}

export function PublicLayout() {
  const { visible: memberBar } = useMemberBarState()

  return (
    <div className={memberBar ? 'flex min-h-screen flex-col pb-[76px] md:pb-[88px]' : 'flex min-h-screen flex-col'}>
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <SupportWidget />
      <MemberBar />
    </div>
  )
}
