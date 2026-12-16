import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  Gavel,
  MessageSquare,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { fmtDate, money, cn } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Badge, Card, Stars } from '../../components/ui/primitives'
import { Portrait } from '../../components/shared/visuals'
import { Modal } from '../../components/ui/Modal'
import { Field, Textarea } from '../../components/ui/Field'
import { OrderStatusBadge } from './Orders'

const deliverables = [
  { name: '品牌策略陈述 v2.pdf', size: '2.4 MB', at: '2 天前' },
  { name: '主标志与变体（Figma 链接）', size: '—', at: '2 天前' },
  { name: '色彩与字体规范.pdf', size: '1.1 MB', at: '2 天前' },
  { name: '经验收确认的交付清单.md', size: '8 KB', at: '1 天前' },
]

export function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    orders,
    currency,
    sellerOf,
    updateOrderStatus,
    payMilestone,
    submitReview,
  } = useStore()
  const order = orders.find((o) => o.id === id)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [disputeOpen, setDisputeOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reason, setReason] = useState('')

  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="text-[14px] font-bold text-ink-900">订单不存在</p>
        <Link to="/dashboard/orders" className="mt-3 inline-block text-[13px] font-semibold text-brand-600">
          返回订单列表
        </Link>
      </div>
    )
  }

  const seller = sellerOf(order.sellerId)
  const paid = order.milestones.filter((m) => m.status === 'paid').reduce((a, m) => a + m.amount, 0)
  const inReview = order.milestones.filter((m) => m.status === 'review').reduce((a, m) => a + m.amount, 0)

  const statusOrder = ['pending', 'active', 'delivered', 'completed']
  const currentStage = statusOrder.indexOf(order.status)

  return (
    <div className="space-y-5">
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-[12px] text-ink-400 hover:text-brand-600"
      >
        <ArrowLeft size={13} /> 返回订单列表
      </Link>

      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11.5px] text-ink-300">{order.code}</span>
              <OrderStatusBadge status={order.status} />
              <Badge tone="neutral">{order.type === 'service' ? '服务商品' : '外包任务'}</Badge>
            </div>
            <h1 className="mt-2 text-[20px] font-black leading-snug tracking-[-0.02em] text-ink-900">
              {order.title}
            </h1>
            <p className="mt-2 text-[12px] text-ink-400">
              下单于 {fmtDate(order.createdAt)} · 交付截止 {fmtDate(order.dueAt)}
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-[24px] font-black tracking-tight text-ink-900">
              {money(order.amount, currency)}
            </p>
            <p className="text-[11px] text-ink-300">已托管 {money(paid + inReview, currency)}</p>
          </div>
        </div>

        {/* 进度条 */}
        <div className="mt-6 flex items-center gap-2">
          {['已下单', '进行中', '待验收', '已完成'].map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div className="flex-1">
                <div
                  className={cn(
                    'h-1.5 rounded-full',
                    i <= currentStage ? 'bg-brand-600' : 'bg-line',
                  )}
                />
                <p
                  className={cn(
                    'mt-1.5 text-[11px] font-semibold',
                    i <= currentStage ? 'text-ink-900' : 'text-ink-300',
                  )}
                >
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {/* 里程碑 */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[14.5px] font-extrabold text-ink-900">里程碑与放款</h2>
              <span className="text-[11.5px] text-ink-300">
                已放款 {money(paid, currency)} / 共 {money(order.amount, currency)}
              </span>
            </div>
            <div className="space-y-2.5">
              {order.milestones.map((m, i) => (
                <div
                  key={m.id}
                  className={cn(
                    'rounded-[12px] border p-4',
                    m.status === 'review' ? 'border-brand-200 bg-brand-50/40' : 'border-line',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold',
                          m.status === 'paid'
                            ? 'bg-ok text-white'
                            : m.status === 'review'
                              ? 'bg-brand-600 text-white'
                              : 'bg-line text-ink-400',
                        )}
                      >
                        {m.status === 'paid' ? <Check size={13} /> : i + 1}
                      </span>
                      <div>
                        <p className="text-[13px] font-bold text-ink-900">{m.name}</p>
                        <p className="text-[11px] text-ink-400">
                          {m.status === 'paid'
                            ? '已放款给认证会员'
                            : m.status === 'review'
                              ? '交付已提交，等待你验收'
                              : '未开始，资金已托管'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[13.5px] font-extrabold text-ink-900">
                        {money(m.amount, currency)}
                      </span>
                      {m.status === 'review' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            updateOrderStatus(order.id, 'completed')
                            setReviewOpen(true)
                          }}
                        >
                          验收并放款
                        </Button>
                      )}
                      {m.status === 'pending' && order.status === 'pending' && (
                        <Button size="sm" variant="secondary" onClick={() => payMilestone(order.id, m.id)}>
                          支付托管
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[8px] bg-canvas/70 px-3 py-2.5">
              <ShieldCheck size={13} className="mt-[2px] shrink-0 text-brand-600" />
              <p className="text-[11px] leading-relaxed text-ink-400">
                放款后资金 T+1 结算至认证会员账户。若未达验收标准，请先在站内沟通要求修改，不要直接验收。
              </p>
            </div>
          </Card>

          {/* 交付物 */}
          <Card className="p-5">
            <h2 className="mb-3 text-[14.5px] font-extrabold text-ink-900">交付物</h2>
            <div className="divide-y divide-line-soft">
              {deliverables.map((d) => (
                <div key={d.name} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[7px] bg-canvas text-ink-400">
                    <FileText size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink-900">{d.name}</p>
                    <p className="text-[10.5px] text-ink-300">
                      {d.size} · {d.at}
                    </p>
                  </div>
                  <button className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11.5px] font-semibold text-brand-600 hover:bg-brand-50">
                    <Download size={12} /> 下载
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {/* 任务单与沟通 */}
          <Card className="p-5">
            <h2 className="mb-3 text-[14.5px] font-extrabold text-ink-900">任务单说明</h2>
            <p className="text-[12.5px] leading-[1.85] text-ink-500">
              我们是做户外装备的出海品牌，需要一套能直接用在包装与亚马逊详情页的视觉系统。
              品牌调性偏冷静克制，不要活泼色。交付需含 Vi 手册与全部源文件。
            </p>
            <div className="mt-4 flex gap-2">
              <Link
                to="/dashboard/messages"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 text-[12px] font-semibold text-ink-700 hover:border-ink-200"
              >
                <MessageSquare size={13} /> 联系认证会员
              </Link>
              <button
                onClick={() => setDisputeOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 text-[12px] font-semibold text-ink-500 hover:border-danger/40 hover:text-danger"
              >
                <AlertTriangle size={13} /> 发起争议
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          {/* 认证会员 */}
          {seller && (
            <Card className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">服务方</p>
              <Link to={`/u/${seller.username}`} className="mt-3 flex items-center gap-3 hover:opacity-90">
                <Portrait name={seller.name} size={42} />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-ink-900">{seller.name}</p>
                  <p className="truncate text-[11px] text-ink-400">{seller.title}</p>
                </div>
              </Link>
              <div className="mt-3 flex items-center gap-1.5 text-[11.5px]">
                <Stars value={seller.rating} />
                <b className="text-ink-900">{seller.rating.toFixed(1)}</b>
                <span className="text-ink-300">· {seller.completed} 单完成</span>
              </div>
              <div className="mt-3 space-y-1.5 border-t border-line-soft pt-3 text-[11.5px]">
                <p className="flex justify-between">
                  <span className="text-ink-400">平均响应</span>
                  <span className="font-semibold text-ink-900">{seller.responseHours} 小时</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-ink-400">准时交付率</span>
                  <span className="font-semibold text-ink-900">{seller.onTimeRate}%</span>
                </p>
              </div>
            </Card>
          )}

          {/* 金额 */}
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">金额明细</p>
            <div className="mt-3 space-y-2 text-[12px]">
              {[
                ['订单金额', money(order.amount, currency)],
                ['平台服务费', `- ${money(order.fee, currency)}`],
                ['认证会员实收', money(order.amount - order.fee, currency)],
                ['已放款', money(paid, currency)],
                ['待验收冻结', money(inReview, currency)],
              ].map(([k, v]) => (
                <p key={k} className="flex justify-between">
                  <span className="text-ink-400">{k}</span>
                  <span className="font-semibold text-ink-900">{v}</span>
                </p>
              ))}
            </div>
            <div className="mt-3 border-t border-line-soft pt-3">
              <div className="flex items-center gap-1.5 text-[11px] text-ink-400">
                <Wallet size={12} className="text-brand-500" /> 资金托管于第三方账户
              </div>
            </div>
          </Card>

          {/* 时间线 */}
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">订单动态</p>
            <div className="mt-3 space-y-3">
              {[
                { t: '交付已提交，等待验收', at: '1 天前', icon: CheckCircle2, tone: 'brand' },
                { t: '认证会员上传第 2 阶段交付物', at: '2 天前', icon: FileText, tone: 'neutral' },
                { t: '第 1 阶段验收通过并放款', at: '9 天前', icon: Check, tone: 'ok' },
                { t: '订单创建，资金进入托管', at: '9 天前', icon: Clock3, tone: 'neutral' },
              ].map((e) => (
                <div key={e.t} className="flex gap-2.5">
                  <e.icon
                    size={14}
                    className={cn(
                      'mt-[3px] shrink-0',
                      e.tone === 'ok' ? 'text-ok' : e.tone === 'brand' ? 'text-brand-600' : 'text-ink-300',
                    )}
                  />
                  <div>
                    <p className="text-[12px] font-medium text-ink-700">{e.t}</p>
                    <p className="text-[10.5px] text-ink-300">{e.at}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="评价这位认证会员"
        desc="评价会公开显示，并影响认证会员的搜索排序。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>
              稍后再说
            </Button>
            <Button
              onClick={() => {
                submitReview(order.id)
                setReviewOpen(false)
                navigate('/dashboard/orders')
              }}
            >
              提交评价
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-[10px] bg-ok-soft px-3 py-2.5">
            <CheckCircle2 size={14} className="text-ok" />
            <p className="text-[12px] font-semibold text-ok">验收通过，{money(order.amount - order.fee, currency)} 已放款给认证会员</p>
          </div>
          <div>
            <p className="mb-2 text-[12.5px] font-semibold text-ink-700">你的评分</p>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)} className="p-0.5">
                  <Star
                    size={24}
                    className={n <= rating ? 'fill-[#F36D34] text-[#F36D34]' : 'fill-line text-line'}
                    strokeWidth={1}
                  />
                </button>
              ))}
            </div>
          </div>
          <Field label="评价内容" hint="具体说明哪里做得好或哪里可以改进，比一句「很好」有用得多。">
            <Textarea
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="例如：策略陈述里有一句话直接改变了我们的定价逻辑…"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        title="发起争议仲裁"
        desc="争议将由平台介入裁定，平均 3 个工作日出具结论。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDisputeOpen(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                updateOrderStatus(order.id, 'disputed')
                setDisputeOpen(false)
              }}
            >
              提交仲裁
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-[8px] bg-warn-soft px-3 py-2.5">
            <Gavel size={14} className="mt-[2px] shrink-0 text-warn" />
            <p className="text-[11.5px] leading-relaxed text-warn">
              提交后该订单资金将保持冻结，双方无法单方面放款或提现。请确认已尝试过站内沟通。
            </p>
          </div>
          <Field label="争议原因" required>
            <Textarea
              rows={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="例如：第 2 阶段交付的 Vi 手册缺少色彩规范章节，与任务单说明不符…"
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
