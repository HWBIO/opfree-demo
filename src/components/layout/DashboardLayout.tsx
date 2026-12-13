import { NavLink, Outlet } from 'react-router-dom'
import {
  BadgeDollarSign,
  CreditCard,
  UserRound,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Package,
  BadgeCheck,
  Star,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { SiteHeader } from './SiteHeader'
import { MemberBar, useMemberBarState } from '../shared/MemberBar'
import { KIND_LABEL, approvedKinds, pendingKindOf, resolveActiveMember } from '../../lib/kyc'
import { useStore } from '../../lib/store'
import { money, cn, num } from '../../lib/utils'
import { Portrait } from '../shared/visuals'
import { Badge } from '../ui/primitives'

interface Item {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  end?: boolean
}

export function DashboardLayout() {
  const { user, conversations, orders, currency, kyc, activeMember } = useStore()
  const { visible: memberBar } = useMemberBarState()
  const kycPending = !!pendingKindOf(kyc)
  const current = resolveActiveMember(kyc, activeMember)
  const kycTag = current
    ? approvedKinds(kyc).length > 1
      ? `${KIND_LABEL[current]} · 可切换`
      : KIND_LABEL[current]
    : kycPending
      ? '审核中'
      : '未认证'
  const unread = conversations.reduce((a, c) => a + c.unread, 0)
  const openOrders = orders.filter((o) => ['active', 'delivered', 'disputed'].includes(o.status)).length

  const items: Item[] = [
    { to: '/dashboard', label: '工作台', icon: LayoutDashboard, end: true },
    { to: '/dashboard/profile', label: '我的档案', icon: UserRound },
    { to: '/dashboard/kyc', label: '会员认证', icon: BadgeCheck },
    { to: '/dashboard/payout', label: '收款账户', icon: CreditCard },
    { to: '/dashboard/orders', label: '我的订单', icon: FolderKanban, count: openOrders },
    { to: '/dashboard/messages', label: '站内消息', icon: MessageSquare, count: unread },
    { to: '/dashboard/services', label: '我的服务', icon: Package },
    { to: '/dashboard/portfolio', label: '作品集', icon: FileText },
    { to: '/dashboard/quotes', label: '报价单', icon: BadgeDollarSign },
    { to: '/dashboard/reviews', label: '评价管理', icon: Star },
    { to: '/dashboard/wallet', label: '钱包与提现', icon: Wallet },
  ]

  return (
    <div className={memberBar ? 'min-h-screen bg-canvas/40 pb-[76px] md:pb-[88px]' : 'min-h-screen bg-canvas/40'}>
      <SiteHeader />
      <div className="wrap-wide flex gap-8 py-8">
        <aside className="hidden w-[232px] shrink-0 lg:block">
          <div className="sticky top-[92px]">
            <div className="rounded-[16px] border border-line bg-white p-4">
              <div className="flex items-center gap-3">
                <Portrait name={user?.name ?? '访客'} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-ink-900">
                    {user?.name ?? '未登录'}
                  </p>
                  <p className="truncate text-[11px] text-ink-300">{kycTag}</p>
                </div>
              </div>
              <div className="mt-3.5 flex items-center justify-between rounded-[10px] bg-brand-50 px-3 py-2.5">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-brand-700/70">
                    可用余额
                  </p>
                  <p className="text-[15px] font-extrabold text-brand-800">
                    {money(user?.balance ?? 0, currency)}
                  </p>
                </div>
                <Badge tone="brand">待结算 {money(user?.pending ?? 0, currency)}</Badge>
              </div>
            </div>

            <nav className="mt-4 space-y-0.5">
              {items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-[13.5px] font-semibold transition-colors',
                      isActive
                        ? 'bg-white text-ink-900 shadow-[0_1px_2px_rgba(11,18,32,0.06)] ring-1 ring-line'
                        : 'text-ink-500 hover:bg-white/70 hover:text-ink-900',
                    )
                  }
                >
                  <it.icon size={16} className="text-ink-300" />
                  {it.label}
                  {!!it.count && (
                    <span className="ml-auto rounded-full bg-brand-600 px-1.5 py-0.5 text-[10.5px] font-bold text-white">
                      {it.count}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 rounded-[14px] border border-line bg-white p-4">
              <p className="text-[12px] font-bold text-ink-900">本月经营</p>
              <div className="mt-2.5 space-y-2 text-[11.5px]">
                <div className="flex justify-between">
                  <span className="text-ink-400">完成订单</span>
                  <span className="font-bold text-ink-900">
                    {num(orders.filter((o) => o.status === 'completed').length)} 单
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-400">成交额</span>
                  <span className="font-bold text-ink-900">
                    {money(
                      orders.filter((o) => o.status === 'completed').reduce((a, o) => a + o.amount, 0),
                      currency,
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-400">评分</span>
                  <span className="font-bold text-ink-900">4.9 / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* 移动端横向导航 */}
          <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto lg:hidden">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full border px-3 py-1.5 text-[12.5px] font-semibold',
                    isActive
                      ? 'border-brand-200 bg-brand-50 text-brand-700'
                      : 'border-line bg-white text-ink-500',
                  )
                }
              >
                {it.label}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </div>
      </div>
      <MemberBar />
    </div>
  )
}
