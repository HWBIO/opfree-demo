import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CircleDollarSign,
  Clock3,
  MessageSquare,
  Package,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { money, num, timeAgo } from '../../lib/utils'
import { Badge, Card, Progress, Stat } from '../../components/ui/primitives'
import { ButtonLink } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'
import { OrderStatusBadge } from './Orders'

export function Dashboard() {
  const { user, orders, conversations, services, currency, sellerOf } = useStore()
  const active = orders.filter((o) => ['active', 'delivered', 'disputed'].includes(o.status))
  const unread = conversations.reduce((a, c) => a + c.unread, 0)
  const myServices = services.filter((s) => s.status === 'active').slice(0, 3)
  const completedValue = orders
    .filter((o) => o.status === 'completed')
    .reduce((a, o) => a + o.amount, 0)

  return (
    <div className="space-y-5">
      {/* 欢迎条 */}
      <Card className="relative overflow-hidden p-6">
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-60"
          style={{
            background:
              'radial-gradient(120% 120% at 100% 0%, #E9F1F9 0%, rgba(233,241,249,0) 65%)',
          }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="hidden md:block"><span className="eyebrow">Dashboard</span></div>
            <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">
              下午好，{user?.name ?? '访客'}
            </h1>
            <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
              你有 <b className="text-ink-900">{active.length}</b> 个进行中的订单、
              <b className="text-ink-900"> {unread} </b>
              条未读消息。
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <ButtonLink to="/dashboard/messages" variant="secondary" size="md">
              <MessageSquare size={15} /> 消息
            </ButtonLink>
            <ButtonLink to="/dashboard/orders" size="md">
              查看订单 <ArrowRight size={14} />
            </ButtonLink>
          </div>
        </div>
      </Card>

      {/* 数据 */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
        <Stat
          label="可用余额"
          value={money(user?.balance ?? 0, currency)}
          hint={`待结算 ${money(user?.pending ?? 0, currency)}`}
          icon={<CircleDollarSign size={16} />}
          tone="brand"
        />
        <Stat
          label="进行中订单"
          value={active.length}
          hint="含待验收与争议中"
          icon={<Package size={16} />}
        />
        <Stat
          label="历史成交额"
          value={money(completedValue, currency)}
          hint={`累计 ${orders.filter((o) => o.status === 'completed').length} 单`}
          icon={<TrendingUp size={16} />}
        />
        <Stat label="我的评分" value="4.9" hint="基于 37 条真实评价" icon={<Star size={16} />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr] [&>*]:min-w-0">
        {/* 进行中订单 */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14.5px] font-extrabold text-ink-900">进行中的订单</h2>
            <Link
              to="/dashboard/orders"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
            >
              全部 <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {active.slice(0, 4).map((o) => {
              const seller = sellerOf(o.sellerId)
              return (
                <Link
                  key={o.id}
                  to={`/dashboard/orders/${o.id}`}
                  className="block rounded-[12px] border border-line p-4 transition-colors hover:border-brand-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink-900">{o.title}</p>
                      <p className="mt-1 flex items-center gap-2 text-[11.5px] text-ink-400">
                        <span className="font-mono">{o.code}</span>
                        <span className="text-ink-200">·</span>
                        {seller && <span>{seller.name}</span>}
                        <span className="text-ink-200">·</span>
                        <span>{money(o.amount, currency)}</span>
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={o.progress} className="flex-1" />
                    <span className="text-[11px] font-semibold text-ink-400">{o.progress}%</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </Card>

        {/* 消息 */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14.5px] font-extrabold text-ink-900">
              最近消息
              {unread > 0 && <Badge tone="brand" className="ml-2">{unread} 未读</Badge>}
            </h2>
            <Link to="/dashboard/messages" className="text-[12px] font-semibold text-brand-600">
              全部
            </Link>
          </div>
          <div className="space-y-1">
            {conversations.map((c) => (
              <Link
                key={c.id}
                to="/dashboard/messages"
                className="flex items-start gap-2.5 rounded-[9px] p-2 transition-colors hover:bg-line-soft"
              >
                <Portrait name={c.peerName} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink-900">
                    {c.peerName}
                    {c.unread > 0 && <span className="h-1.5 w-1.5 rounded-full bg-danger" />}
                  </p>
                  <p className="truncate text-[11.5px] text-ink-400">{c.messages[c.messages.length - 1]?.text}</p>
                </div>
                <span className="shrink-0 text-[10.5px] text-ink-300">
                  {timeAgo(c.messages[c.messages.length - 1]?.at ?? '')}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        {/* 我的服务 */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14.5px] font-extrabold text-ink-900">我的服务</h2>
            <Link to="/dashboard/services" className="text-[12px] font-semibold text-brand-600">
              管理
            </Link>
          </div>
          <div className="space-y-2">
            {myServices.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-[10px] border border-line p-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-[7px] bg-brand-50 text-brand-600">
                  <Package size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-ink-900">{s.title}</p>
                  <p className="text-[11px] text-ink-400">
                    {money(s.price, currency)} · {num(s.orders)} 单成交 · 评分 {s.rating.toFixed(1)}
                  </p>
                </div>
                <Badge tone="ok">在售</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* 待办 */}
        <Card className="p-5">
          <h2 className="mb-4 text-[14.5px] font-extrabold text-ink-900">待办事项</h2>
          <div className="space-y-2">
            {[
              { icon: Clock3, text: '1 个订单待验收', to: '/dashboard/orders', tone: 'warn' as const },
              { icon: MessageSquare, text: `${unread} 条未读消息待回复`, to: '/dashboard/messages', tone: 'brand' as const },
              { icon: Zap, text: '3 个外包任务与你的技能匹配', to: '/tasks', tone: 'neutral' as const },
              { icon: Star, text: '2 个已完成订单待评价', to: '/dashboard/orders', tone: 'neutral' as const },
            ].map((t) => (
              <Link
                key={t.text}
                to={t.to}
                className="flex items-center gap-3 rounded-[9px] px-3 py-2.5 transition-colors hover:bg-line-soft"
              >
                <t.icon size={15} className="text-ink-300" />
                <span className="flex-1 text-[12.5px] font-medium text-ink-700">{t.text}</span>
                <ArrowRight size={13} className="text-ink-300" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
