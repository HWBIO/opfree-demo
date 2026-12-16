import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  Check,
  ChevronDown,
  Clock3,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { reviews as seedReviews } from '../lib/mock'
import { cn, money, num, daysFromNow } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Badge, Card, Progress, Stars } from '../components/ui/primitives'
import { Portrait, ServiceCover, categoryName } from '../components/shared/visuals'
import { Modal } from '../components/ui/Modal'
import { Field, Textarea } from '../components/ui/Field'
import { ServiceCard } from '../components/shared/cards'

export function ServiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { services, sellerOf, currency, placeOrder, user } = useStore()
  const service = services.find((s) => s.id === id)
  const [pkgId, setPkgId] = useState<'basic' | 'standard' | 'premium'>('basic')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [brief, setBrief] = useState('')
  const [placed, setPlaced] = useState<string | null>(null)
  const [openFaq, setOpenFaq] = useState(0)

  const seller = service ? sellerOf(service.sellerId) : undefined
  const pkg = service?.packages.find((p) => p.id === pkgId) ?? service?.packages[0]

  const related = useMemo(() => {
    if (!service) return []
    return services
      .filter((s) => s.id !== service.id && s.categoryId === service.categoryId && s.status === 'active')
      .slice(0, 3)
  }, [services, service])

  if (!service || !pkg) {
    return (
      <div className="wrap py-24 text-center">
        <p className="text-[15px] font-bold text-ink-900">服务不存在或已下架</p>
        <Link to="/services" className="mt-4 inline-block text-[13px] font-semibold text-brand-600">
          返回服务市场
        </Link>
      </div>
    )
  }

  const submit = () => {
    const order = placeOrder(service, pkgId, pkg.price)
    setConfirmOpen(false)
    setPlaced(order.code)
  }

  return (
    <div className="bg-canvas/30">
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
        {/* 主区 */}
        <div className="min-w-0 space-y-5">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand">{categoryName(service.categoryId)}</Badge>
              {service.featured && <Badge tone="ink">本周精选</Badge>}
              <span className="inline-flex items-center gap-1 text-[12px] text-ink-400">
                <Star size={12} className="fill-[#F36D34] text-[#F36D34]" />
                <b className="text-ink-900">{service.rating.toFixed(1)}</b>
                （{num(service.reviews)} 条评价）
                <span className="text-ink-200">·</span>
                {num(service.orders)} 单成交
              </span>
            </div>
            <h1 className="text-[26px] font-black leading-[1.28] tracking-[-0.03em] text-ink-900 sm:text-[30px]">
              {service.title}
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-[1.8] text-ink-500">{service.summary}</p>
          </div>

          {/* 认证会员条 */}
          {seller && (
            <Link
              to={`/u/${seller.username}`}
              className="flex items-center gap-3.5 rounded-[14px] border border-line bg-white p-4 transition-colors hover:border-brand-200"
            >
              <Portrait name={seller.name} size={46} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[14px] font-bold text-ink-900">
                  {seller.name}
                  {seller.verified && <BadgeCheck size={14} className="text-brand-600" />}
                  <Badge tone="neutral" className="ml-1">
                    {seller.level}
                  </Badge>
                </p>
                <p className="mt-0.5 truncate text-[12px] text-ink-400">{seller.title}</p>
              </div>
              <div className="hidden items-center gap-6 text-center sm:flex">
                {[
                  { v: seller.rating.toFixed(1), l: '评分' },
                  { v: `${seller.onTimeRate}%`, l: '准时' },
                  { v: `${seller.responseHours}h`, l: '响应' },
                ].map((m) => (
                  <div key={m.l}>
                    <p className="text-[14px] font-extrabold text-ink-900">{m.v}</p>
                    <p className="text-[10.5px] text-ink-300">{m.l}</p>
                  </div>
                ))}
              </div>
            </Link>
          )}

          <Card className="overflow-hidden">
            <div className="p-4">
              <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
                <ServiceCover
                  categoryId={service.categoryId}
                  tone={service.coverTone}
                  ratio="aspect-[16/10]"
                  meta={`${service.deliveryDays} 天交付 · ${service.packages.length} 档套餐`}
                />
                <div className="hidden grid-rows-2 gap-3 sm:grid">
                  <ServiceCover
                    categoryId={service.categoryId}
                    tone="slate"
                    label="调色板"
                    ratio="h-full min-h-[92px]"
                    compact
                  />
                  <ServiceCover
                    categoryId={service.categoryId}
                    tone="ink"
                    label="应用示例"
                    ratio="h-full min-h-[92px]"
                    compact
                  />
                </div>
              </div>
            </div>
            <div className="px-6 pb-6">
              <h2 className="text-[16px] font-extrabold text-ink-900">关于这项服务</h2>
              <div className="mt-3 space-y-3.5 text-[13.5px] leading-[1.85] text-ink-500">
                {service.description.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <h3 className="mt-7 text-[14px] font-extrabold text-ink-900">交付清单</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-[13px] text-ink-600">
                    <Check size={14} className="mt-[3px] shrink-0 text-ok" />
                    {d}
                  </li>
                ))}
              </ul>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Clock3, t: '按里程碑交付', d: '每阶段验收后再放款' },
                  { icon: RefreshCw, t: '含修改轮次', d: `本套餐 ${pkg.revisions} 轮修改` },
                  { icon: ShieldCheck, t: '资金托管', d: '验收不通过可申请仲裁' },
                ].map((b) => (
                  <div key={b.t} className="rounded-[10px] border border-line bg-canvas/60 p-3.5">
                    <b.icon size={15} className="text-brand-600" />
                    <p className="mt-2 text-[12.5px] font-bold text-ink-900">{b.t}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink-400">{b.d}</p>
                  </div>
                ))}
              </div>

              <h3 className="mt-7 text-[14px] font-extrabold text-ink-900">常见问题</h3>
              <div className="mt-2 divide-y divide-line">
                {service.faqs.map((f, i) => (
                  <div key={f.q}>
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left"
                    >
                      <span className="text-[13px] font-semibold text-ink-900">{f.q}</span>
                      <ChevronDown
                        size={15}
                        className={cn('shrink-0 text-ink-300 transition-transform', openFaq === i && 'rotate-180')}
                      />
                    </button>
                    {openFaq === i && (
                      <p className="pb-3.5 text-[12.5px] leading-relaxed text-ink-500">{f.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* 评价 */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-ink-900">买家评价</h2>
              <div className="flex items-center gap-2">
                <Stars value={service.rating} size={14} />
                <span className="text-[13px] font-bold text-ink-900">{service.rating.toFixed(1)}</span>
                <span className="text-[12px] text-ink-300">/ {num(service.reviews)} 条</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 rounded-[10px] bg-canvas/70 px-4 py-3">
              {[
                ['交付质量', 5.0],
                ['沟通顺畅', 4.9],
                ['按时交付', 4.8],
                ['性价比', 4.7],
              ].map(([label, v]) => (
                <div key={String(label)} className="min-w-[120px] flex-1">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-ink-400">{label}</span>
                    <span className="font-bold text-ink-900">{Number(v).toFixed(1)}</span>
                  </div>
                  <Progress value={(Number(v) / 5) * 100} className="mt-1" />
                </div>
              ))}
            </div>
            <div className="mt-4 divide-y divide-line">
              {seedReviews.slice(0, 3).map((r) => (
                <div key={r.id} className="py-4">
                  <div className="flex items-center gap-2.5">
                    <Portrait name={r.author} size={32} />
                    <div>
                      <p className="text-[12.5px] font-bold text-ink-900">{r.author}</p>
                      <p className="text-[11px] text-ink-300">{r.authorCountry}</p>
                    </div>
                    <span className="ml-auto flex items-center gap-2">
                      <Stars value={r.rating} />
                      <span className="text-[11px] text-ink-300">{num(Math.abs(Math.round(Math.random() * 20 + 3)))} 天前</span>
                    </span>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-[1.8] text-ink-600">{r.body}</p>
                  {r.sellerReply && (
                    <div className="mt-2.5 rounded-[8px] bg-canvas/70 px-3 py-2.5">
                      <p className="text-[11px] font-bold text-ink-700">认证会员回复</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-500">{r.sellerReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* 下单栏 */}
        <aside className="lg:sticky lg:top-[88px] lg:h-fit">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 pb-1 pt-4">
              <div className="flex gap-1">
                {service.packages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPkgId(p.id)}
                    className={cn(
                      'flex-1 rounded-t-[8px] border-b-2 px-2 pb-2.5 pt-1 text-[12px] font-bold transition-colors',
                      pkgId === p.id
                        ? 'border-brand-600 text-brand-700'
                        : 'border-transparent text-ink-400 hover:text-ink-700',
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-end justify-between">
                <span className="text-[28px] font-black tracking-tight text-ink-900">
                  {money(pkg.price, currency)}
                </span>
                <span className="text-[11.5px] text-ink-300">一次性 · 含平台费</span>
              </div>

              <div className="mt-3.5 flex items-center gap-4 text-[12px] text-ink-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={13} /> {pkg.days} 天交付
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw size={13} /> {pkg.revisions} 轮修改
                </span>
              </div>

              <ul className="mt-4 space-y-2 border-t border-line-soft pt-4">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[12.5px] text-ink-600">
                    <Check size={13} className="mt-[3px] shrink-0 text-ok" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2">
                <Button block size="lg" onClick={() => (user ? setConfirmOpen(true) : navigate('/login'))}>
                  继续 · {money(pkg.price, currency)}
                </Button>
                <Button block variant="secondary" onClick={() => navigate('/dashboard/messages')}>
                  <MessageSquare size={15} /> 先联系认证会员
                </Button>
              </div>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-300">
                下单后资金进入托管账户，验收通过才放款给认证会员
              </p>

              <div className="mt-4 space-y-2 border-t border-line pt-4">
                {[
                  '认证会员实名与收款账户已核验',
                  '逾期未交付自动全额退款',
                  '交付争议可申请平台仲裁',
                  '0 项目抽成，认证会员全额保留劳动报酬',
                  '第三方支付/提现通道成本由用户承担，平台不代垫',
                ].map((t) => (
                  <p key={t} className="flex items-start gap-2 text-[11.5px] text-ink-400">
                    <ShieldCheck size={12} className="mt-[3px] shrink-0 text-brand-500" />
                    {t}
                  </p>
                ))}
              </div>
            </div>
          </Card>

          {seller && (
            <Card className="mt-3 p-4">
              <div className="flex items-center gap-2.5">
                <Portrait name={seller.name} size={36} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink-900">{seller.name}</p>
                  <p className="text-[11px] text-ink-300">{seller.responseHours} 小时内回复</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px]">
                <div className="rounded-[8px] bg-canvas/70 px-2.5 py-2">
                  <p className="text-ink-300">完成订单</p>
                  <p className="font-bold text-ink-900">{seller.completed}</p>
                </div>
                <div className="rounded-[8px] bg-canvas/70 px-2.5 py-2">
                  <p className="text-ink-300">复购率</p>
                  <p className="font-bold text-ink-900">{seller.repeatRate}%</p>
                </div>
              </div>
              <Link
                to={`/u/${seller.username}`}
                className="mt-3 block text-center text-[12px] font-semibold text-brand-600 hover:text-brand-700"
              >
                查看完整主页 →
              </Link>
            </Card>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <div className="border-t border-line bg-white">
          <div className="wrap py-12">
            <h2 className="text-[18px] font-extrabold tracking-tight text-ink-900">同类服务</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <ServiceCard key={s.id} service={s} seller={sellerOf(s.sellerId)} />
              ))}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="确认下单"
        desc="资金将进入托管账户，认证会员按里程碑推进交付。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              再想想
            </Button>
            <Button onClick={submit}>确认并支付 {money(pkg.price, currency)}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-[10px] border border-line bg-canvas/60 p-4">
            <p className="text-[13px] font-bold text-ink-900">{service.title}</p>
            <div className="mt-2 flex items-center justify-between text-[12px] text-ink-400">
              <span>
                {pkg.name} · {pkg.days} 天 · {pkg.revisions} 轮修改
              </span>
              <span className="text-[15px] font-extrabold text-ink-900">{money(pkg.price, currency)}</span>
            </div>
          </div>
          <Field
            label="外包说明"
            hint="写清交付物、验收标准与参考资料，能显著减少返工。"
            required
          >
            <Textarea
              rows={4}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="例如：我们是做户外装备的出海品牌，需要一套能直接用在包装和亚马逊详情页的视觉系统…"
            />
          </Field>
          <div className="flex items-start gap-2 rounded-[8px] bg-brand-50 px-3 py-2.5">
            <ShieldCheck size={14} className="mt-[2px] shrink-0 text-brand-600" />
            <p className="text-[11.5px] leading-relaxed text-brand-800/80">
              预计 {daysFromNow(pkg.days).slice(0, 10)} 前完成首轮交付。若认证会员逾期未交付，可一键申请全额退款。
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!placed}
        onClose={() => {
          setPlaced(null)
          navigate('/dashboard/orders')
        }}
        title="下单成功"
        desc="订单已创建，资金已托管。"
        footer={
          <Button
            onClick={() => {
              setPlaced(null)
              navigate('/dashboard/orders')
            }}
          >
            去订单页查看
          </Button>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-500">
          订单号 <b className="font-mono text-ink-900">{placed}</b> 已生成。认证会员确认外包需求后会开始推进，
          你可以在订单详情里查看里程碑进度、下载交付物，或随时发起站内沟通。
        </p>
      </Modal>
    </div>
  )
}
