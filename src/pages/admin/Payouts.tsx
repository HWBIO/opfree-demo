import { Check, Clock3, Wallet, X } from 'lucide-react'
import { useStore } from '../../lib/store'
import { fmtDate, money, timeAgo } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'

export function AdminPayouts() {
  const { payouts, updatePayout, currency } = useStore()
  const pending = payouts.filter((p) => p.status === '待处理')
  const totalPending = pending.reduce((a, p) => a + p.amount, 0)

  const tone = { 待处理: 'warn', 已打款: 'ok', 已拒绝: 'danger' } as const

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900">提现审批</h1>
        <p className="mt-1 text-[12px] text-ink-400">
          核对收款账户姓名与实名信息一致性。不一致、或命中风控规则的一律驳回并要求重新绑定。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['待审批笔数', `${pending.length} 笔`, 'SLA 1 个工作日'],
          ['待出款金额', money(totalPending, currency), '资金已从托管解冻'],
          ['本月已出款', money(59220, currency), '共 141 笔'],
        ].map(([l, v, h], i) => (
          <Card key={String(l)} className={`p-4 ${i === 1 ? 'border-ink-900 bg-ink-900 text-white' : ''}`}>
            <p className={`text-[11px] ${i === 1 ? 'text-white/50' : 'text-ink-400'}`}>{l}</p>
            <p className="mt-1.5 text-[22px] font-black tracking-tight">{v}</p>
            <p className={`text-[10.5px] ${i === 1 ? 'text-white/35' : 'text-ink-300'}`}>{h}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[1.2fr_1.4fr_110px_130px_150px] gap-4 border-b border-line bg-canvas/60 px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-400 lg:grid">
          <span>认证会员</span>
          <span>收款方式</span>
          <span>申请时间</span>
          <span className="text-right">金额</span>
          <span className="text-right">操作</span>
        </div>
        <div className="divide-y divide-line-soft">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="grid grid-cols-2 items-center gap-3 px-5 py-3.5 lg:grid-cols-[1.2fr_1.4fr_110px_130px_150px] lg:gap-4"
            >
              <div className="flex items-center gap-2.5">
                <Portrait name={p.seller} size={30} />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-bold text-ink-900">{p.seller}</p>
                  <p className="text-[10.5px] text-ink-300">实名一致</p>
                </div>
              </div>
              <p className="col-span-2 text-[11.5px] text-ink-500 lg:col-span-1">{p.method}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-ink-400">
                <Clock3 size={11} /> {timeAgo(p.requestedAt)}
              </div>
              <p className="text-right text-[13px] font-extrabold text-ink-900">{money(p.amount, currency)}</p>
              <div className="flex justify-end gap-1.5">
                {p.status === '待处理' ? (
                  <>
                    <Button size="sm" onClick={() => updatePayout(p.id, '已打款')}>
                      <Check size={12} /> 放款
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => updatePayout(p.id, '已拒绝')}>
                      <X size={12} /> 驳回
                    </Button>
                  </>
                ) : (
                  <Badge tone={tone[p.status]}>{p.status}</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-wrap items-center gap-4 p-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-brand-50 text-brand-600">
          <Wallet size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-ink-900">下一结算批次</p>
          <p className="text-[11px] text-ink-400">
            今日 18:00 生成，预计包含 {pending.length} 笔提现，合计 {money(totalPending, currency)}。批次生成后自动对接银行代付接口。
          </p>
        </div>
        <p className="text-[11px] text-ink-300">上次批次 B-1209 · {fmtDate('2025-12-09')}</p>
      </Card>
    </div>
  )
}
