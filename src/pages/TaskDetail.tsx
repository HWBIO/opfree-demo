import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  CalendarClock,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { cn, money, timeAgo } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Badge, Card, Tag } from '../components/ui/primitives'
import { CategoryIcon, Portrait, categoryName } from '../components/shared/visuals'
import { Modal } from '../components/ui/Modal'
import { Field, Input, Textarea } from '../components/ui/Field'

export function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tasks, currency } = useStore()
  const task = tasks.find((t) => t.id === id)
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [quote, setQuote] = useState('')
  const [days, setDays] = useState('')
  const [pitch, setPitch] = useState('')

  if (!task) {
    return (
      <div className="wrap py-24 text-center">
        <p className="text-[15px] font-bold text-ink-900">任务不存在或已关闭</p>
        <Link to="/tasks" className="mt-4 inline-block text-[13px] font-semibold text-brand-600">
          返回工作大厅
        </Link>
      </div>
    )
  }

  // 招聘职位走 /jobs/:id，这里只列同类外包任务单
  const similar = tasks
    .filter((t) => t.id !== task.id && t.kind !== 'job' && t.categoryId === task.categoryId)
    .slice(0, 3)

  return (
    <div className="bg-canvas/30">
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-5">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-ink-900 px-2 py-1 text-[10.5px] font-bold tracking-wide text-white">
                外包任务单
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-400">
                <CategoryIcon categoryId={task.categoryId} size={12} />
                {categoryName(task.categoryId)}
              </span>
              {task.urgent && <Badge tone="warn">急单</Badge>}
              <span className="text-[11.5px] text-ink-300">{timeAgo(task.postedAt)}发布</span>
            </div>
            <h1 className="text-[26px] font-black leading-[1.3] tracking-[-0.03em] text-ink-900 sm:text-[30px]">
              {task.title}
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {[
              {
                icon: CircleDollarSign,
                label: task.budgetType === 'hourly' ? '预算（每小时）' : '固定预算',
                value: `${money(task.budgetMin, currency)} – ${money(task.budgetMax, currency)}`,
              },
              { icon: CalendarClock, label: '期望周期', value: task.duration },
              { icon: Users, label: '已报价', value: `${task.proposals} 人` },
              { icon: Clock3, label: '发布', value: timeAgo(task.postedAt) },
            ].map((m) => (
              <div key={m.label} className="rounded-[12px] border border-line bg-white p-3.5">
                <m.icon size={15} className="text-brand-600" />
                <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-wider text-ink-300">
                  {m.label}
                </p>
                <p className="mt-0.5 text-[13.5px] font-extrabold text-ink-900">{m.value}</p>
              </div>
            ))}
          </div>

          <Card className="p-6">
            <h2 className="text-[15px] font-extrabold text-ink-900">任务单描述</h2>
            <div className="mt-3 space-y-3.5 text-[13.5px] leading-[1.85] text-ink-500">
              {task.description.split('\n\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <h3 className="mt-7 text-[13px] font-extrabold uppercase tracking-wider text-ink-900">
              需要的技能
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {task.skills.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>

            <div className="mt-7 rounded-[10px] border border-line bg-canvas/60 p-4">
              <p className="text-[12px] font-bold text-ink-900">验收标准提示</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-400">
                该发布方历史 23 笔订单中，18 笔在首轮验收即通过。建议投标时明确交付格式与验收流程，
                可显著降低返工概率。
              </p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-[15px] font-extrabold text-ink-900">关于发布方</h2>
            <div className="mt-4 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3">
                <Portrait name={task.client.name} size={46} />
                <div>
                  <p className="flex items-center gap-1.5 text-[14px] font-bold text-ink-900">
                    {task.client.name}
                    {task.client.verified && <BadgeCheck size={14} className="text-brand-600" />}
                  </p>
                  <p className="text-[12px] text-ink-400">{task.client.country}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-[11.5px]">
                {[
                  ['评分', `${task.client.rating.toFixed(1)} / 5`],
                  ['历史订单', `${task.client.reviews} 笔`],
                  ['累计支出', money(task.client.spend, currency)],
                  ['注册', task.client.since],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-ink-300">{k}</p>
                    <p className="font-bold text-ink-900">{v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[8px] bg-ok-soft px-3 py-2.5">
              <ShieldCheck size={14} className="mt-[2px] shrink-0 text-ok" />
              <p className="text-[11.5px] leading-relaxed text-ok">
                该发布方已通过企业实名认证，历史上无争议记录。托管资金由平台冻结，中标后即锁定。
              </p>
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-[88px] lg:h-fit">
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">
              Submit a proposal
            </p>
            <p className="mt-2 text-[22px] font-extrabold tracking-tight text-ink-900">
              {money(task.budgetMin, currency)} – {money(task.budgetMax, currency)}
            </p>
            <p className="mt-1 text-[11.5px] text-ink-400">
              报价免费 · 已有 {task.proposals} 位认证会员投标
            </p>

            <div className="mt-4 space-y-2.5 border-t border-line-soft pt-4 text-[12px]">
              <div className="flex justify-between">
                <span className="text-ink-400">平台佣金</span>
                <span className="font-bold text-ink-900">0（不抽成）</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">第三方通道费</span>
                <span className="font-bold text-ink-900">按实际由用户承担</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">资金托管</span>
                <span className="font-bold text-ink-900">是</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">投标有效期</span>
                <span className="font-bold text-ink-900">14 天</span>
              </div>
            </div>

            <Button block size="lg" className="mt-5" onClick={() => setOpen(true)}>
              <Send size={15} /> 立即报价
            </Button>
            <p className="mt-2.5 text-center text-[11px] text-ink-300">
              附 2 个相关案例的投标，回复率高 3.2 倍
            </p>
          </Card>

          <Card className="mt-3 p-4">
            <p className="text-[12px] font-bold text-ink-900">投标建议</p>
            <ol className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-ink-400">
              <li>1. 首句直接给方案思路，不要先自我介绍。</li>
              <li>2. 明确说明你打算怎么验收，比报价更能建立信任。</li>
              <li>3. 报价落在预算中位数的成交率最高（约 41%）。</li>
            </ol>
          </Card>
        </aside>
      </div>

      {similar.length > 0 && (
        <div className="border-t border-line bg-white">
          <div className="wrap py-12">
            <h2 className="text-[18px] font-extrabold tracking-tight text-ink-900">同类外包</h2>
            <div className="mt-5 space-y-2.5">
              {similar.map((t) => (
                <Link
                  key={t.id}
                  to={`/tasks/${t.id}`}
                  className="flex items-center justify-between rounded-[12px] border border-line p-4 transition-colors hover:border-brand-200"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-bold text-ink-900">{t.title}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink-400">
                      {t.duration} · {t.proposals} 人报价 · {timeAgo(t.postedAt)}
                    </p>
                  </div>
                  <span className="ml-4 shrink-0 text-[13px] font-extrabold text-ink-900">
                    {money(t.budgetMin, currency)} – {money(t.budgetMax, currency)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="提交报价"
        desc="报价免费，中标后平台不抽成。支付、提现的第三方通道成本由用户按实际发生额承担，平台不代垫。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                setOpen(false)
                setSent(true)
              }}
            >
              提交报价
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="你的报价（USD）" required>
              <Input
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder={`${task.budgetMin} – ${task.budgetMax}`}
                inputMode="numeric"
              />
            </Field>
            <Field label="交付周期（天）" required>
              <Input value={days} onChange={(e) => setDays(e.target.value)} placeholder="例如 14" inputMode="numeric" />
            </Field>
          </div>
          <Field label="方案与思路" hint="写清你打算怎么做、怎么验收。" required>
            <Textarea
              rows={6}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="例如：我先用 2 天做信息架构梳理，产出 1 个交互原型给你确认，再进入视觉…"
            />
          </Field>
          <div className={cn('rounded-[8px] bg-brand-50 px-3 py-2.5')}>
            <p className="text-[11.5px] leading-relaxed text-brand-800/80">
              提交后发布方会在站内消息里看到你的报价。14 天内未中标可主动撤回。
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={sent}
        onClose={() => setSent(false)}
        title="报价已提交"
        desc="发布方已收到通知。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSent(false)}>
              继续看任务
            </Button>
            <Button onClick={() => navigate('/dashboard/messages')}>去消息页</Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-500">
          在发布方回复前，你可以补充材料。历史数据显示，报价后 48 小时内收到回复的概率约为 62%。
        </p>
      </Modal>
    </div>
  )
}
