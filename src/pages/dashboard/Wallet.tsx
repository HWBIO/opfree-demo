import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CircleDollarSign,
  CreditCard,
  ShieldCheck,
  Wallet as WalletIcon,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { resolveActiveMember, statusTone, STATUS_LABEL } from '../../lib/kyc'
import { money, fmtDate, num } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Badge, Card, Stat } from '../../components/ui/primitives'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select } from '../../components/ui/Field'
import { Tabs } from '../../components/ui/Tabs'

const ledger = [
  { id: 'l1', type: 'out' as const, title: '订单托管 · 品牌完整版', amount: -5600, at: '2025-12-02', status: '托管中' },
  { id: 'l2', type: 'in' as const, title: '服务收入 · 社媒模板包', amount: 1480, at: '2025-11-28', status: '已结算' },
  { id: 'l3', type: 'in' as const, title: '外包中标 · 短视频剪辑', amount: 1200, at: '2025-11-24', status: '已结算' },
  { id: 'l4', type: 'out' as const, title: '提现 · 招商银行 8821', amount: -2400, at: '2025-11-20', status: '已到账' },
  { id: 'l5', type: 'in' as const, title: '服务收入 · UI 设计系统', amount: 4600, at: '2025-11-15', status: '已结算' },
  { id: 'l6', type: 'out' as const, title: '平台服务费 · 6 笔订单', amount: -742, at: '2025-11-15', status: '已扣除' },
]

export function Wallet() {
  const { user, currency, kyc, payout, activeMember } = useStore()
  const navigate = useNavigate()
  const current = resolveActiveMember(kyc, activeMember)
  const myPayout = current ? payout[current] : null
  const payoutReady = myPayout?.status === 'approved'
  const tail = (myPayout?.data?.bankAccount ?? '').slice(-4)
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [tab, setTab] = useState('all')
  const [done, setDone] = useState(false)

  const list = ledger.filter((l) => (tab === 'all' ? true : tab === 'in' ? l.amount > 0 : l.amount < 0))

  return (
    <div className="space-y-5">
      <div>
        <div className="hidden md:block"><span className="eyebrow">Wallet</span></div>
        <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">钱包与提现</h1>
        <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
          可提现余额为已完成订单的结算金额；托管中的资金在验收通过后才计入。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Card tone="ink" className="relative overflow-hidden p-6">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(80% 80% at 100% 0%, #3FA3DC 0%, rgba(63,163,220,0) 62%)',
            }}
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                可提现余额
              </p>
              <Badge tone="ok">账户正常</Badge>
            </div>
            <p className="mt-3 text-[38px] font-black leading-none tracking-tight">
              {money(user?.balance ?? 0, currency)}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[11.5px]">
              <div>
                <p className="text-white/40">待结算</p>
                <p className="mt-0.5 font-bold">{money(user?.pending ?? 0, currency)}</p>
              </div>
              <div>
                <p className="text-white/40">累计收入</p>
                <p className="mt-0.5 font-bold">{money(86400, currency)}</p>
              </div>
              <div>
                <p className="text-white/40">累计支出</p>
                <p className="mt-0.5 font-bold">{money(user?.spent ?? 0, currency)}</p>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <Button
                className="bg-white text-ink-900 hover:bg-white/90"
                onClick={() => (payoutReady ? setOpen(true) : navigate('/dashboard/payout'))}
              >
                <Banknote size={15} /> {payoutReady ? '提现' : '先绑收款账户'}
              </Button>
              <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white">
                充值
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-300">结算账户</p>
              {myPayout && <Badge tone={statusTone(myPayout.status)}>{STATUS_LABEL[myPayout.status]}</Badge>}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-canvas text-ink-600">
                <CreditCard size={16} />
              </span>
              <div className="min-w-0">
                {payoutReady ? (
                  <>
                    <p className="truncate text-[12.5px] font-bold text-ink-900">
                      {myPayout?.data?.bankName ?? '银行卡'} · 尾号 {tail || '—'}
                    </p>
                    <p className="truncate text-[11px] text-ink-400">
                      {myPayout?.data?.bankAccountName ?? '—'} · 已核验
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[12.5px] font-bold text-ink-900">
                      {current ? '未绑定收款账户' : '未开通会员'}
                    </p>
                    <p className="text-[11px] text-ink-400">
                      {current ? '核验通过后才能提现与结算' : '先完成会员认证，再绑卡'}
                    </p>
                  </>
                )}
              </div>
              <button
                onClick={() => navigate(current ? '/dashboard/payout' : '/dashboard/kyc')}
                className="ml-auto shrink-0 text-[11.5px] font-semibold text-brand-600 hover:underline"
              >
                {payoutReady ? '更换' : current ? '去绑定' : '去认证'}
              </button>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-[8px] bg-canvas/70 px-3 py-2">
              <ShieldCheck size={12} className="mt-[3px] shrink-0 text-brand-500" />
              <p className="text-[10.5px] leading-relaxed text-ink-400">
                收款账户姓名需与实名 / 企业全称一致，否则提现会被驳回。
              </p>
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="本月收入" value={money(7280, currency)} hint="4 笔已结算" icon={<ArrowDownLeft size={15} />} tone="brand" />
            <Stat label="本月支出" value={money(9002, currency)} hint="含托管 5600" icon={<ArrowUpRight size={15} />} />
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-extrabold text-ink-900">交易流水</h2>
          <Tabs
            variant="pill"
            items={[
              { id: 'all', label: '全部', count: ledger.length },
              { id: 'in', label: '收入' },
              { id: 'out', label: '支出' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[1fr_120px_120px_100px] gap-4 border-b border-line bg-canvas/60 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400 sm:grid">
            <span>明细</span>
            <span>日期</span>
            <span>状态</span>
            <span className="text-right">金额</span>
          </div>
          <div className="divide-y divide-line-soft">
            {list.map((l) => (
              <div
                key={l.id}
                className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 sm:grid-cols-[1fr_120px_120px_100px]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      l.amount > 0 ? 'bg-ok-soft text-ok' : 'bg-canvas text-ink-400'
                    }`}
                  >
                    {l.amount > 0 ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                  </span>
                  <p className="text-[12.5px] font-semibold text-ink-900">{l.title}</p>
                </div>
                <span className="hidden text-[11.5px] text-ink-400 sm:block">{fmtDate(l.at)}</span>
                <span className="hidden sm:block">
                  <Badge tone={l.status.includes('托管') ? 'warn' : 'neutral'}>{l.status}</Badge>
                </span>
                <span
                  className={`text-right text-[13px] font-extrabold ${
                    l.amount > 0 ? 'text-ok' : 'text-ink-900'
                  }`}
                >
                  {l.amount > 0 ? '+' : ''}
                  {money(l.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <p className="mt-3 text-right text-[11px] text-ink-300">共 {num(ledger.length)} 条记录 · 仅展示近 30 天</p>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="提现申请"
        desc="T+1 到账，单笔最低 $50。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              disabled={!amount}
              onClick={() => {
                setOpen(false)
                setDone(true)
              }}
            >
              提交申请
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-[10px] border border-line bg-canvas/60 p-4">
            <p className="text-[11px] text-ink-400">可提现</p>
            <p className="text-[22px] font-black text-ink-900">{money(user?.balance ?? 0, currency)}</p>
          </div>
          <Field label="提现金额（USD）" required>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              inputMode="decimal"
            />
          </Field>
          <Field label="到账账户">
            {payoutReady ? (
              <Select defaultValue="bound">
                <option value="bound">
                  {myPayout?.data?.bankName ?? '银行卡'} · 尾号 {tail || '—'}
                </option>
              </Select>
            ) : (
              <div className="flex items-center justify-between rounded-[8px] border border-dashed border-line px-3 py-2.5 text-[12px] text-ink-400">
                还没有通过核验的收款账户
                <button
                  onClick={() => {
                    setOpen(false)
                    navigate('/dashboard/payout')
                  }}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  去绑定
                </button>
              </div>
            )}
          </Field>
          <div className="flex items-start gap-2 rounded-[8px] bg-brand-50 px-3 py-2.5">
            <CircleDollarSign size={13} className="mt-[2px] shrink-0 text-brand-600" />
            <p className="text-[11px] leading-relaxed text-brand-800/80">
              演示环境不会产生真实转账。真实场景下跨行汇款手续费约 $2，从提现金额中扣除。
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={done}
        onClose={() => setDone(false)}
        title="提现申请已提交"
        desc="预计明日 18:00 前到账。"
        footer={<Button onClick={() => setDone(false)}>知道了</Button>}
      >
        <div className="flex items-center gap-3 rounded-[10px] bg-canvas/70 p-4">
          <WalletIcon size={18} className="text-brand-600" />
          <div>
            <p className="text-[13px] font-bold text-ink-900">
              提现 {money(Number(amount) || 0, currency)}
            </p>
            <p className="text-[11.5px] text-ink-400">招商银行 · 尾号 8821 · 处理中</p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
