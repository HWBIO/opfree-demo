import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  FileUp,
  Info,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import { categories } from '../lib/mock'
import { uid } from '../lib/utils'
import { useStore } from '../lib/store'
import { cn, money } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Badge, Card, ChannelTitle } from '../components/ui/primitives'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import { CategoryIcon } from '../components/shared/visuals'

const steps = [
  { id: 1, label: '任务单内容' },
  { id: 2, label: '预算与周期' },
  { id: 3, label: '确认发布' },
]

export function Publish() {
  const navigate = useNavigate()
  const { currency, addTask, user } = useStore()
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({
    title: '',
    categoryId: 'dev',
    budgetType: 'fixed',
    budgetMin: '',
    budgetMax: '',
    duration: '2–3 周',
    description: '',
    visibility: 'public',
    skills: [] as string[],
    skillInput: '',
  })

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const addSkill = () => {
    const v = form.skillInput.trim()
    if (!v || form.skills.includes(v)) return
    setForm((prev) => ({ ...prev, skills: [...prev.skills, v], skillInput: '' }))
  }

  const canNext1 = form.title.trim().length >= 6
  const canNext2 = !!form.budgetMin && !!form.budgetMax
  const code = `TK-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`

  if (done) {
    return (
      <div className="wrap py-16">
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ok-soft text-ok">
            <CircleCheck size={28} />
          </span>
          <h1 className="mt-5 text-[24px] font-black tracking-tight text-ink-900">任务单已发布</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-400">
            任务编号 <b className="font-mono text-ink-900">{code}</b>。符合技能方向的认证会员将收到推送，
            你可以比较方案与报价后，再决定和谁开工。
          </p>
          <div className="mt-6 grid gap-3 text-left">
            {[
              ['推送范围', '按技能与地域匹配认证会员'],
              ['报价方式', '认证会员按方案报价'],
              ['托管要求', '选定认证会员后资金进入托管'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-[10px] border border-line px-4 py-2.5">
                <span className="text-[12px] text-ink-400">{k}</span>
                <span className="text-[12.5px] font-bold text-ink-900">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <Button variant="secondary" block onClick={() => navigate('/tasks')}>
              去工作大厅
            </Button>
            <Button block onClick={() => navigate('/dashboard')}>
              查看我的任务单
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-9">
          <ChannelTitle
            eyebrow="Post a brief"
            title="发布一条任务单"
            desc="免费发布 · 0 会员费 · 0 行政费 · 0 项目抽成（0 佣金） · 报价不满意可以不开工"
          />

          <div className="mt-7 flex items-center gap-3">
            {steps.map((s, i) => (
              <div key={s.id} className="flex flex-1 items-center gap-3">
                <button
                  onClick={() => s.id < step && setStep(s.id)}
                  className="flex items-center gap-2.5 text-left"
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold',
                      step > s.id
                        ? 'bg-ok text-white'
                        : step === s.id
                          ? 'bg-brand-600 text-white'
                          : 'bg-line text-ink-300',
                    )}
                  >
                    {step > s.id ? <Check size={13} /> : s.id}
                  </span>
                  <span
                    className={cn(
                      'text-[12.5px] font-semibold',
                      step >= s.id ? 'text-ink-900' : 'text-ink-300',
                    )}
                  >
                    {s.label}
                  </span>
                </button>
                {i < steps.length - 1 && (
                  <span className={cn('h-px flex-1', step > s.id ? 'bg-ok/40' : 'bg-line')} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap grid gap-7 py-8 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[16px] font-extrabold text-ink-900">先说说你要解决什么问题</h2>
                <p className="mt-1.5 text-[12.5px] text-ink-400">
                  标题写得越具体，匹配到的认证会员越准。避免「需要设计师」这类模糊描述。
                </p>
              </div>
              <Field label="任务单标题" required hint="一句话讲清交付物与场景，例如「把 12 页 SaaS 后台改成深色主题」。">
                <Input
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="例如：3 周内做一个 Shopify 到 Notion 的订单同步工具"
                  maxLength={80}
                />
              </Field>
              <Field label="任务单分类" required>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => set('categoryId', c.id)}
                      className={cn(
                        'flex flex-col items-start gap-1.5 rounded-[10px] border p-3 text-left transition-colors',
                        form.categoryId === c.id
                          ? 'border-brand-500 bg-brand-50'
                          : 'border-line hover:border-ink-200',
                      )}
                    >
                      <CategoryIcon
                        categoryId={c.id}
                        size={15}
                        className={form.categoryId === c.id ? 'text-brand-600' : 'text-ink-400'}
                      />
                      <span
                        className={cn(
                          'text-[12px] font-semibold',
                          form.categoryId === c.id ? 'text-brand-700' : 'text-ink-600',
                        )}
                      >
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field
                label="任务单描述"
                required
                hint="建议包含：背景、具体要做什么、交付格式、验收标准。"
              >
                <Textarea
                  rows={8}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder={`背景：我们现在的订单靠人工抄进 Notion，每天 60 单，容易错漏。\n\n需要做什么：做一个定时同步工具，按小时拉取 Shopify 新订单写入 Notion 数据库。\n\n交付格式：可运行的代码 + 部署说明 + 日志样例。\n\n验收标准：连续 3 天同步无错漏，失败记录能自动重试。`}
                />
              </Field>
              <Field label="技能标签" hint="按回车添加，最多 8 个。">
                <div className="flex gap-2">
                  <Input
                    value={form.skillInput}
                    onChange={(e) => set('skillInput', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSkill()
                      }
                    }}
                    placeholder="例如 Node.js、Shopify API"
                  />
                  <Button variant="secondary" onClick={addSkill} className="shrink-0">
                    <Plus size={15} /> 添加
                  </Button>
                </div>
              </Field>
              {form.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium text-ink-600"
                    >
                      {s}
                      <button
                        onClick={() => setForm((p) => ({ ...p, skills: p.skills.filter((x) => x !== s) }))}
                        className="text-ink-300 hover:text-danger"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[16px] font-extrabold text-ink-900">预算与时间</h2>
                <p className="mt-1.5 text-[12.5px] text-ink-400">
                  给一个区间而不是单点价格。数据显示，区间的报价数量比单点高 2.4 倍。
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="计费方式">
                  <Select value={form.budgetType} onChange={(e) => set('budgetType', e.target.value)}>
                    <option value="fixed">固定预算</option>
                    <option value="hourly">按小时计费</option>
                  </Select>
                </Field>
                <Field label="期望周期">
                  <Select value={form.duration} onChange={(e) => set('duration', e.target.value)}>
                    {['1 周内', '1–2 周', '2–3 周', '3–4 周', '1–2 个月', '2 个月以上'].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={form.budgetType === 'hourly' ? '最低时薪（USD）' : '预算下限（USD）'} required>
                  <Input
                    value={form.budgetMin}
                    onChange={(e) => set('budgetMin', e.target.value)}
                    placeholder="例如 1800"
                    inputMode="numeric"
                  />
                </Field>
                <Field label={form.budgetType === 'hourly' ? '最高时薪（USD）' : '预算上限（USD）'} required>
                  <Input
                    value={form.budgetMax}
                    onChange={(e) => set('budgetMax', e.target.value)}
                    placeholder="例如 2600"
                    inputMode="numeric"
                  />
                </Field>
              </div>
              <div className="rounded-[10px] border border-brand-100 bg-brand-50/60 p-4">
                <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-800">
                  <Sparkles size={13} /> 填写建议
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-brand-700/80">
                  写清交付物、验收标准与时间节点；预算区间与 {categories.find((c) => c.id === form.categoryId)?.name} 分类需求匹配，更容易收到高质量报价。
                </p>
              </div>
              <Field label="附件" hint="支持参考图、任务单文档、现有素材链接。当前暂不上传真实文件。">
                <div className="flex items-center gap-3 rounded-[10px] border border-dashed border-line bg-canvas/50 px-4 py-6">
                  <FileUp size={20} className="text-ink-300" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink-600">拖拽文件到此处，或点击选择</p>
                    <p className="text-[11px] text-ink-300">PDF / Figma / 图片，单个不超过 50MB</p>
                  </div>
                </div>
              </Field>
              <Field label="可见范围">
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    ['public', '公开发布', '所有认证会员都能看到并报价'],
                    ['invite', '定向邀请', '仅邀请你指定的认证会员报价'],
                  ].map(([v, t, d]) => (
                    <button
                      key={v}
                      onClick={() => set('visibility', v)}
                      className={cn(
                        'rounded-[10px] border p-3.5 text-left transition-colors',
                        form.visibility === v ? 'border-brand-500 bg-brand-50' : 'border-line',
                      )}
                    >
                      <p className="text-[12.5px] font-bold text-ink-900">{t}</p>
                      <p className="mt-0.5 text-[11.5px] text-ink-400">{d}</p>
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[16px] font-extrabold text-ink-900">确认无误后发布</h2>
                <p className="mt-1.5 text-[12.5px] text-ink-400">
                  发布后可随时编辑预算与描述，已投递的认证会员会收到变更通知。
                </p>
              </div>
              <div className="overflow-hidden rounded-[12px] border border-line">
                <div className="border-b border-line bg-canvas/60 px-5 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">预览</p>
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="ink">外包任务</Badge>
                    <Badge tone="neutral">{categories.find((c) => c.id === form.categoryId)?.name}</Badge>
                    {form.visibility === 'invite' && <Badge tone="warn">定向邀请</Badge>}
                  </div>
                  <h3 className="mt-3 text-[17px] font-extrabold leading-snug text-ink-900">
                    {form.title || '（未填写标题）'}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-[13px] leading-[1.8] text-ink-500">
                    {form.description || '（未填写描述）'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {form.skills.map((s) => (
                      <span key={s} className="rounded-md border border-line px-2 py-0.5 text-[11px] text-ink-400">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3.5">
                    <span className="text-[12px] text-ink-400">
                      {form.duration} · {form.budgetType === 'hourly' ? '按小时' : '固定预算'}
                    </span>
                    <span className="text-[15px] font-extrabold text-ink-900">
                      {form.budgetMin ? money(Number(form.budgetMin), currency) : '$—'} –{' '}
                      {form.budgetMax ? money(Number(form.budgetMax), currency) : '$—'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-[8px] bg-ok-soft px-3.5 py-3">
                <Info size={14} className="mt-[2px] shrink-0 text-ok" />
                <p className="text-[11.5px] leading-relaxed text-ok">
                  发布后平台会按技能与地域匹配度向认证会员推送。选定中标者后，资金进入托管，
                  按里程碑验收放款。
                </p>
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
            <Button
              variant="ghost"
              onClick={() => (step === 1 ? navigate('/tasks') : setStep(step - 1))}
            >
              <ArrowLeft size={14} /> {step === 1 ? '取消' : '上一步'}
            </Button>
            {step < 3 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={step === 1 ? !canNext1 : !canNext2}
              >
                下一步 <ArrowRight size={14} />
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => {
                  addTask({
                    id: uid('tk'),
                    title: form.title.trim(),
                    categoryId: form.categoryId,
                    budgetType: form.budgetType as 'fixed' | 'hourly',
                    budgetMin: Number(form.budgetMin) || 0,
                    budgetMax: Number(form.budgetMax) || 0,
                    duration: form.duration,
                    proposals: 0,
                    postedAt: new Date().toISOString(),
                    skills: form.skills,
                    summary: form.description.split('\n')[0].slice(0, 80) || form.title,
                    description: form.description,
                    client: {
                      name: user?.name ?? '我',
                      country: user?.country ?? '中国 · 杭州',
                      rating: 5.0,
                      reviews: 0,
                      verified: true,
                      spend: 0,
                      since: '2023-05',
                    },
                    visibility: form.visibility as 'public' | 'invite',
                    status: 'open',
                    urgent: form.duration === '1 周内',
                  })
                  setDone(true)
                }}
              >
                确认发布
              </Button>
            )}
          </div>
        </Card>

        <aside className="hidden lg:block">
          <div className="sticky top-[88px] space-y-3">
            <Card className="p-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand-600">
                Why post a brief
              </p>
              <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-ink-500">
                {[
                  '0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）',
                  '免费发布，报价不满意可以不开工',
                  '平台按技能与地域匹配度定向推送认证会员',
                  '中标后资金托管，验收通过才放款',
                  '交付有争议可申请平台仲裁',
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check size={13} className="mt-[3px] shrink-0 text-ok" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line-soft pt-3 text-[11px] leading-relaxed text-ink-400">
                第三方支付/提现通道成本由用户按实际发生额承担，平台不代垫。
              </p>
            </Card>
            <Card tone="ink" className="p-5">
              <p className="text-[13px] font-extrabold">不想等报价？</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/55">
                如果任务单边界清晰，直接去服务市场买现成的服务包更快。
              </p>
              <Link
                to="/services"
                className="mt-3 inline-flex h-9 items-center rounded-[7px] bg-white px-3.5 text-[12px] font-bold text-ink-900"
              >
                浏览服务市场
              </Link>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  )
}
