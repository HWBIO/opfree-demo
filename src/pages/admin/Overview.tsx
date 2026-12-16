import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  Gavel,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { revenueSeries, categories } from '../../lib/mock'
import { compact, money, monthLabel, num } from '../../lib/utils'
import { Badge, Card, Progress } from '../../components/ui/primitives'

const catGmv = [
  { id: 'design', gmv: 148000 },
  { id: 'dev', gmv: 126000 },
  { id: 'ai', gmv: 88000 },
  { id: 'copy', gmv: 46000 },
  { id: 'video', gmv: 54000 },
  { id: 'growth', gmv: 32000 },
  { id: 'biz', gmv: 38000 },
]

export function AdminOverview() {
  const { orders, pendingServices, adminUsers, currency } = useStore()
  const thisMonth = revenueSeries[revenueSeries.length - 1]
  const prev = revenueSeries[revenueSeries.length - 2]
  const gmvGrowth = ((thisMonth.gmv - prev.gmv) / prev.gmv) * 100
  const pendingKyc = adminUsers.filter((u) => u.kyc === '待审核')
  const disputes = orders.filter((o) => o.status === 'disputed')

  const kpis = [
    { label: '本月 GMV', value: compact(thisMonth.gmv, currency), delta: `${gmvGrowth.toFixed(1)}%`, icon: CircleDollarSign, hint: `上月 ${compact(prev.gmv, currency)}` },
    { label: '平台收入', value: compact(thisMonth.revenue, currency), delta: `${(((thisMonth.revenue - prev.revenue) / prev.revenue) * 100).toFixed(1)}%`, icon: TrendingUp, hint: '服务费 + 佣金' },
    { label: '本月订单', value: num(thisMonth.orders), delta: `${(((thisMonth.orders - prev.orders) / prev.orders) * 100).toFixed(1)}%`, icon: ShieldCheck, hint: `上月 ${num(prev.orders)} 单` },
    { label: '活跃认证会员', value: num(4120), delta: '3.4%', icon: Users, hint: '近 30 天有成交' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">Operations</p>
          <h1 className="mt-2 text-[22px] font-black tracking-[-0.03em] text-ink-900">运营概览</h1>
          <p className="mt-1.5 text-[12px] text-ink-400">数据截至 2026-12-11 14:00 · 全部为演示数据</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/services"
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 text-[12px] font-semibold text-ink-700 hover:border-ink-200"
          >
            服务审核
            {pendingServices.length > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
                {pendingServices.length}
              </span>
            )}
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-ink-900 px-3.5 text-[12px] font-semibold text-white hover:bg-ink-800"
          >
            <Gavel size={13} /> 处理争议
            {disputes.length > 0 && (
              <span className="rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">
                {disputes.length}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => {
          const dark = i === 0
          const down = k.delta.startsWith('-')
          return (
            <div
              key={k.label}
              className={`rounded-[16px] border p-5 ${
                dark ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <span className={`text-[11.5px] font-semibold ${dark ? 'text-white/50' : 'text-ink-400'}`}>
                  {k.label}
                </span>
                <k.icon size={15} className={dark ? 'text-white/40' : 'text-brand-500'} />
              </div>
              <p className="mt-2 text-[26px] font-black leading-none tracking-tight">{k.value}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                    down
                      ? 'bg-danger-soft text-danger'
                      : dark
                        ? 'bg-white/15 text-white'
                        : 'bg-ok-soft text-ok'
                  }`}
                >
                  {down ? <ArrowDownRight size={10} /> : <ArrowUpRight size={10} />} {k.delta}
                </span>
                <span className={`text-[10.5px] ${dark ? 'text-white/35' : 'text-ink-300'}`}>{k.hint}</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {/* 趋势 */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-extrabold text-ink-900">GMV 与平台收入</h2>
              <p className="mt-0.5 text-[11px] text-ink-300">近 12 个月 · 单位：美元</p>
            </div>
            <div className="flex items-center gap-3 text-[10.5px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand-600" /> GMV
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-ink-900" /> 收入
              </span>
            </div>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gmvFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#022A67" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#022A67" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EEF2F8" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={monthLabel}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v) => `${v / 1000}K`}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => `${v / 1000}K`}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: any, name: any) => [
                    `$${num(v)}`,
                    name === 'gmv' ? 'GMV' : '平台收入',
                  ]}
                  labelFormatter={(m: any) => monthLabel(String(m))}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E3E9F2',
                    fontSize: 2,
                    boxShadow: '0 8px 24px -12px rgba(11,18,32,0.2)',
                  }}
                  itemStyle={{ fontSize: 12 }}
                  labelStyle={{ fontSize: 11, color: '#6B7E94' }}
                />
                <Area
                  type="monotone"
                  yAxisId="left"
                  dataKey="gmv"
                  isAnimationActive={false}
                  stroke="#022A67"
                  strokeWidth={2}
                  fill="url(#gmvFill)"
                />
                <Area
                  type="monotone"
                  yAxisId="right"
                  dataKey="revenue"
                  isAnimationActive={false}
                  stroke="#3FA3DC"
                  strokeWidth={1.5}
                  fill="transparent"
                  strokeDasharray="4 3"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 待办 */}
        <Card className="p-5">
          <h2 className="text-[14px] font-extrabold text-ink-900">待处理队列</h2>
          <p className="mt-0.5 text-[11px] text-ink-300">按 SLA 剩余时间排序</p>
          <div className="mt-3.5 space-y-2">
            {[
              { icon: ShieldCheck, label: '服务待审核', count: pendingServices.length, sla: 'SLA 12h', to: '/admin/services', tone: 'brand' as const },
              { icon: UserPlus, label: '实名待审核', count: pendingKyc.length, sla: 'SLA 24h', to: '/admin/users', tone: 'neutral' as const },
              { icon: Gavel, label: '争议待仲裁', count: disputes.length, sla: 'SLA 3d', to: '/admin/orders', tone: 'danger' as const },
              { icon: CircleDollarSign, label: '提现待审批', count: 2, sla: 'SLA 1d', to: '/admin/payouts', tone: 'neutral' as const },
            ].map((t) => (
              <Link
                key={t.label}
                to={t.to}
                className="flex items-center gap-3 rounded-[10px] border border-line p-3 transition-colors hover:border-brand-200"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-[7px] ${
                    t.tone === 'danger'
                      ? 'bg-danger-soft text-danger'
                      : t.tone === 'brand'
                        ? 'bg-brand-50 text-brand-600'
                        : 'bg-canvas text-ink-500'
                  }`}
                >
                  <t.icon size={14} />
                </span>
                <div className="flex-1">
                  <p className="text-[12px] font-bold text-ink-900">{t.label}</p>
                  <p className="text-[10.5px] text-ink-300">{t.sla}</p>
                </div>
                <span className="text-[16px] font-black text-ink-900">{t.count}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* 分类 GMV */}
        <Card className="p-5">
          <h2 className="text-[14px] font-extrabold text-ink-900">分类 GMV 分布</h2>
          <p className="mt-0.5 text-[11px] text-ink-300">本月 · 单位：美元</p>
          <div className="mt-3 h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catGmv} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#EEF2F8" vertical={false} />
                <XAxis
                  dataKey="id"
                  tickFormatter={(id) => categories.find((c) => c.id === id)?.name.slice(0, 2) ?? id}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v) => `${v / 1000}K`}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => `${v / 1000}K`}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: any) => [`$${num(v)}`, 'GMV']}
                  labelFormatter={(id: any) => categories.find((c) => c.id === id)?.name ?? String(id)}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E9F2' }}
                  itemStyle={{ fontSize: 12 }}
                  labelStyle={{ fontSize: 11, color: '#6B7E94' }}
                />
                <Bar dataKey="gmv" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {catGmv.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#022A67' : '#DCE6F1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 分类构成 */}
        <Card className="p-5">
          <h2 className="text-[14px] font-extrabold text-ink-900">收入构成</h2>
          <p className="mt-0.5 text-[11px] text-ink-300">按业务模式拆分</p>
          <div className="mt-4 space-y-3.5">
            {[
              { label: '服务商品成交费（10%）', value: 26800, pct: 71, tone: 'bg-brand-600' },
              { label: '外包任务成交费（8%）', value: 8200, pct: 22, tone: 'bg-ink-900' },
              { label: '认证会员增值服务订阅', value: 2600, pct: 7, tone: 'bg-brand-300' },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-ink-600">{r.label}</span>
                  <span className="font-bold text-ink-900">{money(r.value, currency)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line-soft">
                  <div className={`h-full rounded-full ${r.tone}`} style={{ width: `${r.pct}%` }} />
                </div>
                <p className="mt-1 text-[10px] text-ink-300">占比 {r.pct}%</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-[10px] bg-canvas/70 px-3.5 py-3">
            <span className="text-[11.5px] text-ink-500">本月收入合计</span>
            <span className="text-[16px] font-black text-ink-900">{money(37600, currency)}</span>
          </div>
        </Card>
      </div>

      {/* 近期订单 */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-[14px] font-extrabold text-ink-900">近期订单</h2>
          <Link to="/admin/orders" className="text-[11.5px] font-semibold text-brand-600">
            查看全部
          </Link>
        </div>
        <div className="divide-y divide-line-soft">
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="font-mono text-[10.5px] text-ink-300">{o.code}</span>
              <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-ink-900">{o.title}</span>
              <Badge tone={o.status === 'disputed' ? 'danger' : o.status === 'completed' ? 'ok' : 'brand'}>
                {o.status === 'disputed' ? '争议中' : o.status === 'completed' ? '已完成' : '进行中'}
              </Badge>
              <span className="w-[80px] text-right text-[12px] font-bold text-ink-900">
                {money(o.amount, currency)}
              </span>
              <Progress value={o.progress} className="w-[90px]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
