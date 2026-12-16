import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  Gavel,
  Radar,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/primitives'
import { Logo } from '../shared/Logo'

const items: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/admin', label: '运营概览', icon: Radar, end: true },
  { to: '/admin/users', label: '用户与认证', icon: Users },
  { to: '/admin/services', label: '服务审核', icon: ShieldCheck },
  { to: '/admin/orders', label: '订单仲裁', icon: Gavel },
  { to: '/admin/finance', label: '结算与出款', icon: BarChart3 },
  { to: '/admin/payouts', label: '提现审批', icon: Wallet },
]

export function AdminLayout() {
  const { pendingServices, adminUsers, orders, resetDemo } = useStore()
  const pendingKyc = adminUsers.filter((u) => u.kyc === '待审核').length
  const disputes = orders.filter((o) => o.status === 'disputed').length

  const counts: Record<string, number> = {
    '/admin/users': pendingKyc,
    '/admin/services': pendingServices.length,
    '/admin/orders': disputes,
  }

  return (
    <div className="min-h-screen bg-canvas/60">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col bg-ink-900 p-4 lg:flex">
          <Link to="/admin" className="flex flex-col gap-1.5 px-2 py-3">
            <Logo variant="light" height={25} to={null} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
              运营控制台 · Operations
            </span>
          </Link>

          <nav className="mt-6 space-y-0.5">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] font-semibold transition-colors',
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/50 hover:bg-white/5 hover:text-white/85',
                  )
                }
              >
                <it.icon size={15} />
                {it.label}
                {!!counts[it.to] && (
                  <span className="ml-auto rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {counts[it.to]}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-[10px] border border-white/10 p-3">
            <p className="text-[11px] font-bold text-white/80">演示环境</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-white/40">
              全部数据为模拟数据，审核与仲裁操作会真实写入本地状态。
            </p>
            <button
              onClick={resetDemo}
              className="mt-2.5 w-full rounded-[6px] border border-white/15 py-1.5 text-[10.5px] font-semibold text-white/60 transition-colors hover:border-white/30 hover:text-white"
            >
              重置演示数据
            </button>
          </div>

          <Link
            to="/"
            className="mt-3 flex items-center gap-2 rounded-[8px] px-3 py-2 text-[12px] font-semibold text-white/45 hover:text-white"
          >
            <ArrowLeft size={13} /> 返回前台
          </Link>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/85 px-6 backdrop-blur-xl">
            <span className="text-[13px] font-bold text-ink-900">运营后台</span>
            <Badge tone="neutral">Demo</Badge>
            <div className="no-scrollbar ml-auto flex items-center gap-1 overflow-x-auto lg:hidden">
              {items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.end}
                  className={({ isActive }) =>
                    cn(
                      'whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold',
                      isActive ? 'bg-ink-900 text-white' : 'text-ink-500',
                    )
                  }
                >
                  {it.label}
                </NavLink>
              ))}
            </div>
            <div className="ml-auto hidden items-center gap-2 text-[12px] text-ink-400 lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              系统正常 · 今日结算批次已生成
            </div>
          </header>
          <div className="p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
