import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download, TrendingUp } from 'lucide-react'
import { revenueSeries, categories } from '../../lib/mock'
import { useStore } from '../../lib/store'
import { money, monthLabel, num } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Tabs } from '../../components/ui/Tabs'
import { cn } from '../../lib/utils'

const byCategory = [
  { id: 'design', gmv: 148000, fee: 0.1 },
  { id: 'dev', gmv: 126000, fee: 0.1 },
  { id: 'ai', gmv: 88000, fee: 0.1 },
  { id: 'video', gmv: 54000, fee: 0.1 },
  { id: 'copy', gmv: 46000, fee: 0.1 },
  { id: 'biz', gmv: 38000, fee: 0.08 },
  { id: 'growth', gmv: 32000, fee: 0.08 },
]

const batches = [
  { id: 'B-1209', date: '2025-12-09', count: 42, amount: 18640, status: '已出款' },
  { id: 'B-1208', date: '2025-12-08', count: 37, amount: 15220, status: '已出款' },
  { id: 'B-1207', date: '2025-12-07', count: 29, amount: 11890, status: '已出款' },
  { id: 'B-1206', date: '2025-12-06', count: 33, amount: 13470, status: '已出款' },
]

export function AdminFinance() {
  const { currency } = useStore()
  const [tab, setTab] = useState('month')

  const totalGmv = revenueSeries.reduce((a, r) => a + r.gmv, 0)
  const totalRevenue = revenueSeries.reduce((a, r) => a + r.revenue, 0)
  const totalOrders = revenueSeries.reduce((a, r) => a + r.orders, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900">抽成与结算</h1>
          <p className="mt-1 text-[12px] text-ink-400">
            服务商品抽成 10%、外包任务 8%，仅对已完成订单计费。退款订单不计抽成。
          </p>
        </div>
        <Button variant="secondary" size="sm">
          <Download size={13} /> 导出 CSV
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['近 12 月 GMV', money(totalGmv, currency), '含全部成交'],
          ['平台收入', money(totalRevenue, currency), `综合费率 ${((totalRevenue / totalGmv) * 100).toFixed(1)}%`],
          ['订单总数', num(totalOrders), '已完成订单'],
          ['客单价', money(totalGmv / totalOrders, currency), '较上月 +4.2%'],
        ].map(([l, v, h]) => (
          <Card key={String(l)} className="p-4">
            <p className="text-[11px] text-ink-400">{l}</p>
            <p className="mt-1.5 text-[22px] font-black tracking-tight text-ink-900">{v}</p>
            <p className="mt-0.5 text-[10.5px] text-ink-300">{h}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-extrabold text-ink-900">月度收入趋势</h2>
              <p className="text-[10.5px] text-ink-300">平台抽成收入 · 单位美元</p>
            </div>
            <Badge tone="ok">
              <TrendingUp size={10} /> 持续增长
            </Badge>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueSeries} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#EEF2F8" vertical={false} />
                <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fontSize: 10, fill: '#8B9BAE' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${v / 1000}K`} tick={{ fontSize: 10, fill: '#8B9BAE' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: any) => [`$${num(v)}`, '平台收入']}
                  labelFormatter={(m: any) => monthLabel(String(m))}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E9F2' }}
                  itemStyle={{ fontSize: 12 }}
                  labelStyle={{ fontSize: 11, color: '#6B7E94' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#022A67" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-[13.5px] font-extrabold text-ink-900">分类 GMV 与抽成</h2>
            <p className="text-[10.5px] text-ink-300">本月 · 单位美元</p>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#EEF2F8" vertical={false} />
                <XAxis
                  dataKey="id"
                  tickFormatter={(id) => categories.find((c) => c.id === id)?.name.slice(0, 2) ?? id}
                  tick={{ fontSize: 10, fill: '#8B9BAE' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tickFormatter={(v) => `${v / 1000}K`} tick={{ fontSize: 10, fill: '#8B9BAE' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: any) => [`$${num(v)}`, 'GMV']}
                  labelFormatter={(id: any) => categories.find((c) => c.id === id)?.name ?? String(id)}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E9F2' }}
                  itemStyle={{ fontSize: 12 }}
                  labelStyle={{ fontSize: 11, color: '#6B7E94' }}
                />
                <Bar dataKey="gmv" fill="#022A67" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13.5px] font-extrabold text-ink-900">明细</h2>
          <Tabs
            variant="pill"
            items={[
              { id: 'month', label: '按月份' },
              { id: 'cat', label: '按分类' },
              { id: 'batch', label: '结算批次' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>

        <Card className="overflow-hidden">
          {tab === 'month' && (
            <table className="w-full table-fixed text-[12px]">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-400">
                  <th className="w-[16%] px-5 py-2.5">月份</th>
                  <th className="w-[24%] px-5 py-2.5 text-right">GMV</th>
                  <th className="w-[22%] px-5 py-2.5 text-right">平台收入</th>
                  <th className="w-[18%] px-5 py-2.5 text-right">订单数</th>
                  <th className="w-[20%] px-5 py-2.5 text-right">综合费率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {[...revenueSeries].reverse().map((r) => (
                  <tr key={r.month} className="hover:bg-canvas/40">
                    <td className="px-5 py-2.5 font-semibold text-ink-900">{monthLabel(r.month)}</td>
                    <td className="px-5 py-2.5 text-right text-ink-600">{money(r.gmv, currency)}</td>
                    <td className="px-5 py-2.5 text-right font-bold text-ink-900">{money(r.revenue, currency)}</td>
                    <td className="px-5 py-2.5 text-right text-ink-600">{num(r.orders)}</td>
                    <td className="px-5 py-2.5 text-right text-ink-600">
                      {((r.revenue / r.gmv) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'cat' && (
            <table className="w-full table-fixed text-[12px]">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-400">
                  <th className="w-[22%] px-5 py-2.5">分类</th>
                  <th className="w-[24%] px-5 py-2.5 text-right">GMV</th>
                  <th className="w-[16%] px-5 py-2.5 text-right">抽成比例</th>
                  <th className="w-[22%] px-5 py-2.5 text-right">平台收入</th>
                  <th className="w-[14%] px-5 py-2.5 text-right">占比</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {byCategory.map((c) => {
                  const total = byCategory.reduce((a, x) => a + x.gmv, 0)
                  return (
                    <tr key={c.id} className="hover:bg-canvas/40">
                      <td className="px-5 py-2.5 font-semibold text-ink-900">
                        {categories.find((x) => x.id === c.id)?.name}
                      </td>
                      <td className="px-5 py-2.5 text-right text-ink-600">{money(c.gmv, currency)}</td>
                      <td className="px-5 py-2.5 text-right text-ink-600">{c.fee * 100}%</td>
                      <td className="px-5 py-2.5 text-right font-bold text-ink-900">
                        {money(c.gmv * c.fee, currency)}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <span className={cn('font-semibold text-ink-600')}>
                          {((c.gmv / total) * 100).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}

          {tab === 'batch' && (
            <table className="w-full table-fixed text-[12px]">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-400">
                  <th className="w-[22%] px-5 py-2.5">批次号</th>
                  <th className="w-[24%] px-5 py-2.5">结算日期</th>
                  <th className="w-[16%] px-5 py-2.5 text-right">笔数</th>
                  <th className="w-[22%] px-5 py-2.5 text-right">出款金额</th>
                  <th className="w-[16%] px-5 py-2.5 text-right">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {batches.map((b) => (
                  <tr key={b.id} className="hover:bg-canvas/40">
                    <td className="px-5 py-2.5 font-mono text-[11.5px] font-semibold text-ink-900">{b.id}</td>
                    <td className="px-5 py-2.5 text-ink-600">{b.date}</td>
                    <td className="px-5 py-2.5 text-right text-ink-600">{b.count}</td>
                    <td className="px-5 py-2.5 text-right font-bold text-ink-900">{money(b.amount, currency)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <Badge tone="ok">{b.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  )
}
