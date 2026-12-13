import { useMemo, useState } from 'react'
import { Download, FileText, Plus, Send, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { BRAND } from '../../lib/mock'
import { fmtDate, money, uid } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Badge, Card } from '../../components/ui/primitives'
import { Field, Input, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { Logo } from '../../components/shared/Logo'

interface Row {
  id: string
  name: string
  qty: number
  price: number
}

export function Quote() {
  const { user, currency } = useStore()
  const [client, setClient] = useState('Lumen Labs')
  const [contact, setContact] = useState('hannah@lumenlabs.io')
  const [project, setProject] = useState('品牌视觉识别系统 · 完整版')
  const [valid, setValid] = useState('14')
  const [note, setNote] = useState(
    '报价含 3 轮修改与全部源文件交付。确认后需支付 30% 预付款启动项目，余款按里程碑结算。报价有效期 14 天。',
  )
  const [rows, setRows] = useState<Row[]>([
    { id: uid('r'), name: '品牌策略与定位梳理', qty: 1, price: 1600 },
    { id: uid('r'), name: '主标志与响应式变体', qty: 1, price: 2200 },
    { id: uid('r'), name: 'Vi 手册与设计规范（30 页）', qty: 1, price: 1400 },
    { id: uid('r'), name: '应用延展（包装 / 社媒 / 展架）', qty: 3, price: 200 },
  ])
  const [done, setDone] = useState(false)

  const subtotal = useMemo(() => rows.reduce((a, r) => a + r.qty * r.price, 0), [rows])
  const deposit = Math.round(subtotal * 0.3)

  const update = (id: string, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const today = new Date().toISOString()

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="hidden md:block"><span className="eyebrow">Quotation</span></div>
          <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">报价单工具</h1>
          <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
            填好直接生成可发送的报价单。行业数据显示，带明细条目的报价单成交率比「一口价」高 34%。
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setDone(true)}>
            <Download size={15} /> 导出 PDF
          </Button>
          <Button onClick={() => setDone(true)}>
            <Send size={15} /> 发送给客户
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        {/* 表单 */}
        <div className="space-y-3">
          <Card className="p-5">
            <p className="mb-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-ink-300">客户信息</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="客户 / 公司名">
                <Input value={client} onChange={(e) => setClient(e.target.value)} />
              </Field>
              <Field label="联系人邮箱">
                <Input value={contact} onChange={(e) => setContact(e.target.value)} />
              </Field>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="项目名称">
                <Input value={project} onChange={(e) => setProject(e.target.value)} />
              </Field>
              <Field label="有效期（天）">
                <Input value={valid} onChange={(e) => setValid(e.target.value)} inputMode="numeric" />
              </Field>
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-300">费用明细</p>
              <button
                onClick={() => setRows((prev) => [...prev, { id: uid('r'), name: '', qty: 1, price: 0 }])}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 hover:text-brand-700"
              >
                <Plus size={12} /> 添加条目
              </button>
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_56px_84px_28px] gap-2 text-[10.5px] font-semibold text-ink-300">
                <span>条目</span>
                <span className="text-center">数量</span>
                <span className="text-right">单价</span>
                <span />
              </div>
              {rows.map((r) => (
                <div key={r.id} className="grid grid-cols-[1fr_56px_84px_28px] items-center gap-2">
                  <Input
                    value={r.name}
                    onChange={(e) => update(r.id, { name: e.target.value })}
                    placeholder="交付项描述"
                    className="h-9 text-[12.5px]"
                  />
                  <Input
                    value={r.qty}
                    onChange={(e) => update(r.id, { qty: Number(e.target.value) || 0 })}
                    className="h-9 text-center text-[12.5px]"
                    inputMode="numeric"
                  />
                  <Input
                    value={r.price}
                    onChange={(e) => update(r.id, { price: Number(e.target.value) || 0 })}
                    className="h-9 text-right text-[12.5px]"
                    inputMode="numeric"
                  />
                  <button
                    onClick={() => setRows((prev) => prev.filter((p) => p.id !== r.id))}
                    className="text-ink-300 hover:text-danger"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-line-soft pt-3 text-[12.5px]">
              <p className="flex justify-between text-ink-400">
                <span>小计</span>
                <span className="font-semibold text-ink-900">{money(subtotal, currency)}</span>
              </p>
              <p className="flex justify-between text-ink-400">
                <span>预付款（30%）</span>
                <span className="font-semibold text-ink-900">{money(deposit, currency)}</span>
              </p>
              <p className="flex justify-between pt-1 text-[14px]">
                <span className="font-bold text-ink-900">总计</span>
                <span className="font-extrabold text-ink-900">{money(subtotal, currency)}</span>
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <Field label="条款与备注" hint="付款节奏、修改轮次、交付格式写清楚，能省掉后面一半的争论。">
              <Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </Card>
        </div>

        {/* 预览 */}
        <div className="lg:sticky lg:top-[88px] lg:h-fit">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <p className="text-[11.5px] font-semibold text-ink-400">实时预览</p>
            <Badge tone="neutral">A4 · {currency}</Badge>
          </div>
          <div className="rounded-[14px] border border-line bg-white p-7 shadow-[0_18px_50px_-30px_rgba(2,42,103,0.3)]">
            <div className="flex items-start justify-between border-b border-line pb-5">
              <div>
                <Logo height={19} to={null} />
                <p className="mt-2 text-[10.5px] leading-relaxed text-ink-400">
                  {user?.name ?? '郑好'} · {user?.country ?? '中国 · 杭州'}
                  <br />
                  {user?.email ?? 'zhenghao@studio.io'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-black tracking-tight text-ink-900">报价单</p>
                <p className="mt-1 font-mono text-[10.5px] text-ink-400">
                  QT-{today.slice(2, 10).replace(/-/g, '')}-01
                </p>
                <p className="text-[10.5px] text-ink-400">签发 {fmtDate(today)}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-300">致</p>
                <p className="mt-1 text-[12px] font-bold text-ink-900">{client || '—'}</p>
                <p className="text-[10.5px] text-ink-400">{contact || '—'}</p>
              </div>
              <div className="text-right">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-300">项目</p>
                <p className="mt-1 text-[12px] font-bold text-ink-900">{project || '—'}</p>
                <p className="text-[10.5px] text-ink-400">有效期 {valid} 天</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="grid grid-cols-[1fr_32px_70px_74px] gap-2 border-b border-line pb-1.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-300">
                <span>交付项</span>
                <span className="text-center">数量</span>
                <span className="text-right">单价</span>
                <span className="text-right">金额</span>
              </div>
              {rows.map((r) => (
                <div
                  key={r.id}
                  className="grid grid-cols-[1fr_32px_70px_74px] gap-2 border-b border-line-soft py-1.5 text-[11px]"
                >
                  <span className="truncate text-ink-700">{r.name || '未命名条目'}</span>
                  <span className="text-center text-ink-400">{r.qty}</span>
                  <span className="text-right text-ink-400">{money(r.price, currency)}</span>
                  <span className="text-right font-semibold text-ink-900">{money(r.qty * r.price, currency)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-end">
                <div className="w-[190px] space-y-1 text-[11px]">
                  <p className="flex justify-between text-ink-400">
                    <span>小计</span>
                    <span className="text-ink-900">{money(subtotal, currency)}</span>
                  </p>
                  <p className="flex justify-between text-ink-400">
                    <span>预付款 30%</span>
                    <span className="text-ink-900">{money(deposit, currency)}</span>
                  </p>
                  <p className="flex justify-between border-t border-line pt-1.5 text-[13px] font-extrabold text-ink-900">
                    <span>总计</span>
                    <span>{money(subtotal, currency)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-[8px] bg-canvas/70 p-3">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-300">条款</p>
              <p className="mt-1 whitespace-pre-wrap text-[10.5px] leading-relaxed text-ink-500">{note}</p>
            </div>

            <div className="mt-5 flex items-end justify-between border-t border-line pt-3">
              <p className="text-[9px] leading-relaxed text-ink-300">
                本报价单由 {BRAND.nameEn} 生成 · {BRAND.email}
              </p>
              <span className="flex items-center gap-1 text-[9px] text-ink-300">
                <FileText size={10} /> 第 1 页 / 共 1 页
              </span>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={done}
        onClose={() => setDone(false)}
        title="报价单已生成"
        desc="演示环境不会真实发送邮件或下载文件。"
        footer={<Button onClick={() => setDone(false)}>知道了</Button>}
      >
        <div className="space-y-2 text-[12.5px] text-ink-500">
          <p>
            报价单 <b className="text-ink-900">{client}</b> · {project} 已生成，
            总额 <b className="text-ink-900">{money(subtotal, currency)}</b>。
          </p>
          <p className="text-[11.5px] text-ink-400">
            真实场景下可接入 PDF 生成服务与邮件发送。当前为纯前端演示，预览即最终版式。
          </p>
        </div>
      </Modal>
    </div>
  )
}
