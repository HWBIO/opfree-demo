import { useState } from 'react'
import { AlertTriangle, Check, FileText, Gavel, MessageSquare, Scale } from 'lucide-react'
import { useStore } from '../../lib/store'
import { fmtDate, money } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Field, Textarea } from '../../components/ui/Field'
import { Portrait } from '../../components/shared/visuals'
import { Tabs } from '../../components/ui/Tabs'

export function AdminOrders() {
  const { orders, sellerOf, currency, updateOrderStatus } = useStore()
  const [tab, setTab] = useState('disputed')
  const [decide, setDecide] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [outcome, setOutcome] = useState<'buyer' | 'seller' | 'partial'>('partial')

  const disputes = orders.filter((o) => o.status === 'disputed')
  const active = orders.filter((o) => ['active', 'delivered', 'pending'].includes(o.status))
  const list = tab === 'disputed' ? disputes : active
  const target = orders.find((o) => o.id === decide)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900">订单仲裁</h1>
        <p className="mt-1 text-[12px] text-ink-400">
          只依据两项事实裁定：双方事先约定的验收标准，以及实际交付物是否满足标准。情绪与评价不进入裁定依据。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['待仲裁', disputes.length, 'SLA 3 个工作日', true],
          ['进行中订单', active.length, '含待验收', false],
          ['本月已裁定', '11', '买家中标 6 · 认证会员中标 5', false],
        ].map(([l, v, h, warn]) => (
          <Card key={String(l)} className={`p-4 ${warn ? 'border-danger-soft bg-danger-soft/40' : ''}`}>
            <p className="text-[11px] text-ink-400">{l}</p>
            <p className={`mt-1 text-[22px] font-black ${warn ? 'text-danger' : 'text-ink-900'}`}>{v}</p>
            <p className="text-[10.5px] text-ink-300">{h}</p>
          </Card>
        ))}
      </div>

      <Tabs
        variant="pill"
        items={[
          { id: 'disputed', label: '争议待处理', count: disputes.length },
          { id: 'active', label: '在途订单', count: active.length },
        ]}
        value={tab}
        onChange={setTab}
      />

      <div className="space-y-3">
        {list.map((o) => {
          const seller = sellerOf(o.sellerId)
          return (
            <Card key={o.id} className={`p-5 ${o.status === 'disputed' ? 'border-danger-soft' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-ink-300">{o.code}</span>
                    <Badge tone={o.status === 'disputed' ? 'danger' : 'brand'}>
                      {o.status === 'disputed' ? '争议中' : o.status === 'delivered' ? '待验收' : '进行中'}
                    </Badge>
                    <Badge tone="neutral">{o.type === 'service' ? '服务商品' : '外包任务'}</Badge>
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold text-ink-900">{o.title}</p>
                  <p className="mt-1 text-[11px] text-ink-400">
                    买家 {o.buyerName} · 认证会员 {seller?.name ?? '—'} · 下单 {fmtDate(o.createdAt)} · 截止{' '}
                    {fmtDate(o.dueAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[16px] font-extrabold text-ink-900">{money(o.amount, currency)}</p>
                  <p className="text-[10.5px] text-ink-300">托管中 {money(o.amount * (o.progress / 100), currency)}</p>
                </div>
              </div>

              {o.status === 'disputed' && (
                <div className="mt-3.5 grid gap-2 rounded-[10px] border border-danger-soft bg-danger-soft/30 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-danger">
                    <AlertTriangle size={12} /> 买家主张
                  </p>
                  <p className="text-[11.5px] leading-relaxed text-ink-600">
                    第 2 阶段交付的 Vi 手册缺少色彩规范章节，与任务单说明不符，要求退回该阶段款项。
                  </p>
                  <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-ink-400">
                    <span className="inline-flex items-center gap-1">
                      <FileText size={11} /> 交付物 3 份
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare size={11} /> 沟通记录 24 条
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Scale size={11} /> 已过平台初审
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {o.status === 'disputed' && (
                  <Button size="sm" onClick={() => setDecide(o.id)}>
                    <Gavel size={12} /> 出具裁定
                  </Button>
                )}
                <Button size="sm" variant="secondary">
                  查看证据
                </Button>
                <Button size="sm" variant="ghost">
                  联系双方
                </Button>
                {o.status !== 'disputed' && (
                  <span className="ml-auto text-[10.5px] text-ink-300">无争议，正常履约中</span>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Modal
        open={!!decide}
        onClose={() => setDecide(null)}
        title="出具仲裁裁定"
        desc="裁定结果将立即生效，双方均不可撤销。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDecide(null)}>
              取消
            </Button>
            <Button
              onClick={() => {
                if (decide) updateOrderStatus(decide, 'completed')
                setDecide(null)
              }}
            >
              确认裁定并执行
            </Button>
          </>
        }
      >
        {target && (
          <div className="space-y-4">
            <div className="rounded-[10px] border border-line bg-canvas/60 p-3.5">
              <p className="text-[12px] font-bold text-ink-900">{target.title}</p>
              <p className="mt-1 flex items-center gap-2 text-[11px] text-ink-400">
                <Portrait name={target.buyerName} size={16} /> {target.buyerName}
                <span className="text-ink-200">vs</span>
                <Portrait name={sellerOf(target.sellerId)?.name ?? '认证会员'} size={16} />
                {sellerOf(target.sellerId)?.name}
                <span className="ml-auto font-bold text-ink-900">{money(target.amount, currency)}</span>
              </p>
            </div>
            <Field label="裁定结论">
              <div className="grid gap-2">
                {[
                  ['buyer', '支持买家 · 全额退款', '交付物与约定不符，且认证会员未在规定时间内补交'],
                  ['partial', '部分退款 · 按完成度结算', '已完成阶段正常结算，争议阶段退回买家'],
                  ['seller', '支持认证会员 · 正常放款', '交付物已满足约定验收标准，买家主张不成立'],
                ].map(([v, t, d]) => (
                  <button
                    key={v}
                    onClick={() => setOutcome(v as typeof outcome)}
                    className={`rounded-[10px] border p-3 text-left transition-colors ${
                      outcome === v ? 'border-brand-500 bg-brand-50' : 'border-line hover:border-ink-200'
                    }`}
                  >
                    <p className="text-[12.5px] font-bold text-ink-900">{t}</p>
                    <p className="mt-0.5 text-[11px] text-ink-400">{d}</p>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="裁定说明" hint="会同时发送给买卖双方，请写清依据。">
              <Textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="经核对任务单说明第 3 条与交付物目录，色彩规范章节缺失属实，支持买家退回该阶段款项…"
              />
            </Field>
            <p className="flex items-start gap-1.5 rounded-[8px] bg-warn-soft px-3 py-2.5 text-[11px] leading-relaxed text-warn">
              <Check size={12} className="mt-[2px] shrink-0" />
              裁定后资金将在 1 个工作日内按结论结算或退款，双方可在 7 天内申诉一次。
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
