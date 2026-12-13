import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pause, Play, Plus, Star, Users } from 'lucide-react'
import { useStore } from '../../lib/store'
import { money, num } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Badge, Card, EmptyState, Stat } from '../../components/ui/primitives'
import { ServiceCover, categoryName } from '../../components/shared/visuals'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Field'
import { Toggle } from '../../components/ui/Field'

export function MyServices() {
  const { services, currency } = useStore()
  const mine = services.filter((s) => s.sellerId === 's1' || s.sellerId === 's2')
  const [paused, setPaused] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', price: '', days: '7', cat: 'design', desc: '' })

  const revenue = mine.reduce((a, s) => a + s.price * s.orders * 0.9, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="hidden md:block"><span className="eyebrow">My services</span></div>
          <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">我的服务</h1>
          <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
            服务上架免费，成交后收 10% 服务费。修改价格不会影响已进行中的订单。
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={15} /> 新建服务
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="在售服务" value={mine.length - paused.length} hint={`共 ${mine.length} 项，${paused.length} 项已下架`} />
        <Stat label="累计成交" value={num(mine.reduce((a, s) => a + s.orders, 0))} hint="近 24 个月" />
        <Stat label="累计收入" value={money(revenue, currency)} hint="已扣除平台服务费" tone="brand" />
        <Stat label="平均评分" value="4.9" hint={`${num(mine.reduce((a, s) => a + s.reviews, 0))} 条评价`} />
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={<Plus size={20} />}
          title="还没有上架服务"
          desc="把你的专长拆成三档套餐，明码标价挂出来。买家可以直接下单，不用来回问价。"
          action={<Button onClick={() => setOpen(true)}>创建第一项服务</Button>}
        />
      ) : (
        <div className="space-y-3">
          {mine.map((s) => {
            const isPaused = paused.includes(s.id)
            return (
              <Card key={s.id} className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="w-full shrink-0 sm:w-[168px]">
                    <ServiceCover categoryId={s.categoryId} tone={s.coverTone} ratio="aspect-[16/10]" compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={isPaused ? 'neutral' : 'ok'}>{isPaused ? '已下架' : '在售'}</Badge>
                      <Badge tone="neutral">{categoryName(s.categoryId)}</Badge>
                      {s.featured && <Badge tone="brand">精选</Badge>}
                    </div>
                    <Link
                      to={`/services/${s.id}`}
                      className="mt-1.5 block text-[14px] font-bold text-ink-900 hover:text-brand-700"
                    >
                      {s.title}
                    </Link>
                    <p className="mt-1 line-clamp-1 text-[12px] text-ink-400">{s.summary}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px]">
                      <span className="inline-flex items-center gap-1 text-ink-400">
                        <Star size={12} className="fill-[#F36D34] text-[#F36D34]" />
                        <b className="text-ink-900">{s.rating.toFixed(1)}</b> ({num(s.reviews)})
                      </span>
                      <span className="text-ink-400">
                        <b className="text-ink-900">{num(s.orders)}</b> 单成交
                      </span>
                      <span className="text-ink-400">
                        起价 <b className="text-ink-900">{money(s.price, currency)}</b>
                      </span>
                      <span className="text-ink-400">
                        交付 <b className="text-ink-900">{s.deliveryDays} 天</b>
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 sm:flex-col">
                    <Button variant="secondary" size="sm" onClick={() => setPaused((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id]))}>
                      {isPaused ? <Play size={13} /> : <Pause size={13} />}
                      {isPaused ? '重新上架' : '暂停接单'}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Eye size={13} /> 编辑
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink-900">
            <Users size={14} className="text-brand-600" /> 外包竞标也能赚钱
          </p>
          <p className="mt-1 text-[12px] text-ink-400">
            除了挂服务，你也可以去工作大厅投标。中标后按 8% 收取服务费，未中标不收费。
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex h-9 shrink-0 items-center rounded-[8px] border border-line bg-white px-3.5 text-[12px] font-semibold text-ink-700 hover:border-ink-200"
        >
          去工作大厅
        </Link>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="新建服务"
        desc="先填基础信息，发布后可继续补充套餐与 FAQ。"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                setOpen(false)
                setForm({ title: '', price: '', days: '7', cat: 'design', desc: '' })
              }}
            >
              保存草稿
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="服务标题" required hint="以「我会…」开头能提升点击率，这是行业惯例。">
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="我会为你的出海品牌做一套视觉识别系统"
            />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="分类">
              <Select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
                <option value="design">设计与创意</option>
                <option value="dev">开发与工程</option>
                <option value="ai">AI 与自动化</option>
                <option value="copy">文案与翻译</option>
                <option value="video">影音与动画</option>
                <option value="growth">营销与增长</option>
                <option value="biz">商业与咨询</option>
              </Select>
            </Field>
            <Field label="起价（USD）" required>
              <Input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="3200"
                inputMode="numeric"
              />
            </Field>
            <Field label="交付天数">
              <Input
                value={form.days}
                onChange={(e) => setForm({ ...form, days: e.target.value })}
                inputMode="numeric"
              />
            </Field>
          </div>
          <Field label="服务说明" hint="写清你的流程、交付物与不接什么单，能过滤掉大量无效咨询。">
            <Textarea
              rows={5}
              value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })}
              placeholder="我的流程是：先用一页纸把品牌定位钉死，再从定位推导视觉…"
            />
          </Field>
          <div className="rounded-[10px] border border-line bg-canvas/60 p-3.5">
            <Toggle checked onChange={() => {}} label="允许买家先咨询再下单" />
            <p className="mt-1.5 pl-[46px] text-[11px] text-ink-300">
              关闭后买家只能直接下单，适合标准化程度高的服务。
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
