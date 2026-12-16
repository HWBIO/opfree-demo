import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Filter, FolderKanban } from 'lucide-react'
import { useStore } from '../../lib/store'
import type { OrderStatus } from '../../lib/types'
import { money, fmtDate } from '../../lib/utils'
import { Badge, Card, EmptyState, Progress } from '../../components/ui/primitives'
import { SegmentedControl, Tabs } from '../../components/ui/Tabs'
import { CategoryIcon } from '../../components/shared/visuals'
import { cn } from '../../lib/utils'

const statusMap: Record<OrderStatus, { label: string; tone: 'ok' | 'warn' | 'brand' | 'danger' | 'neutral' }> = {
  pending: { label: '待付款', tone: 'neutral' },
  active: { label: '进行中', tone: 'brand' },
  delivered: { label: '待验收', tone: 'warn' },
  completed: { label: '已完成', tone: 'ok' },
  disputed: { label: '争议中', tone: 'danger' },
  cancelled: { label: '已取消', tone: 'neutral' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = statusMap[status]
  return <Badge tone={s.tone}>{s.label}</Badge>
}

const filters = [
  { id: 'all', label: '全部' },
  { id: 'active', label: '进行中' },
  { id: 'delivered', label: '待验收' },
  { id: 'completed', label: '已完成' },
  { id: 'disputed', label: '争议中' },
]

export function Orders() {
  const { orders, services, currency, sellerOf } = useStore()
  const [side, setSide] = useState('buy')
  const [filter, setFilter] = useState('all')

  const withCat = useMemo(
    () =>
      orders.map((o) => ({
        ...o,
        cat: services.find((s) => s.id === o.serviceId)?.categoryId ?? 'dev',
      })),
    [orders, services],
  )

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: withCat.length }
    withCat.forEach((o) => {
      c[o.status] = (c[o.status] ?? 0) + 1
    })
    return c
  }, [withCat])

  const list = withCat.filter((o) => filter === 'all' || o.status === filter)

  return (
    <div className="space-y-5">
      <div>
        <div className="hidden md:block"><span className="eyebrow">Orders</span></div>
        <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">我的订单</h1>
        <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
          资金托管状态、里程碑进度与交付物都在这里。验收通过后才会放款给认证会员。
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-[220px]">
          <SegmentedControl
            items={[
              { id: 'buy', label: '我买的' },
              { id: 'sell', label: '我卖的' },
            ]}
            value={side}
            onChange={setSide}
          />
        </div>
        <p className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-300">
          <Filter size={12} /> 共 {list.length} 个订单
        </p>
      </div>

      <Tabs
        items={filters.map((f) => ({ id: f.id, label: f.label, count: counts[f.id] ?? 0 }))}
        value={filter}
        onChange={setFilter}
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={20} />}
          title="这里还没有订单"
          desc="去服务市场挑一个现成的服务，或发布外包任务让认证会员来找你。"
          action={
            <Link
              to="/services"
              className="inline-flex h-10 items-center rounded-[8px] bg-brand-600 px-4 text-[13px] font-semibold text-white"
            >
              浏览服务市场
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((o) => {
            const seller = sellerOf(o.sellerId)
            return (
              <Card key={o.id} hover className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex min-w-0 flex-1 gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] bg-brand-50 text-brand-600">
                      <CategoryIcon categoryId={o.cat} size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-ink-300">{o.code}</span>
                        <OrderStatusBadge status={o.status} />
                        <Badge tone="neutral">{o.type === 'service' ? '服务商品' : '外包任务'}</Badge>
                      </div>
                      <Link
                        to={`/dashboard/orders/${o.id}`}
                        className="mt-1.5 block text-[14px] font-bold text-ink-900 hover:text-brand-700"
                      >
                        {o.title}
                      </Link>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-400">
                        <span>认证会员：{seller?.name ?? '—'}</span>
                        <span className="text-ink-200">·</span>
                        <span>下单 {fmtDate(o.createdAt)}</span>
                        <span className="text-ink-200">·</span>
                        <span>交付截止 {fmtDate(o.dueAt)}</span>
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <Progress value={o.progress} className="max-w-[280px] flex-1" />
                        <span className="text-[11px] font-semibold text-ink-400">{o.progress}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <div className="text-right">
                      <p className="text-[17px] font-extrabold tracking-tight text-ink-900">
                        {money(o.amount, currency)}
                      </p>
                      <p className="text-[10.5px] text-ink-300">含平台费 {money(o.fee, currency)}</p>
                    </div>
                    <Link
                      to={`/dashboard/orders/${o.id}`}
                      className={cn(
                        'inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[12px] font-semibold',
                        o.status === 'delivered'
                          ? 'bg-brand-600 text-white hover:bg-brand-700'
                          : 'border border-line bg-white text-ink-700 hover:border-ink-200',
                      )}
                    >
                      {o.status === 'delivered' ? '去验收' : '查看详情'} <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
