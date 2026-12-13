import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  Clock3,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { splitSalary } from '../lib/jobs'
import { timeAgo, workTypeLabel } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Badge, Card, Tag } from '../components/ui/primitives'
import { CategoryIcon, categoryName } from '../components/shared/visuals'
import { Modal } from '../components/ui/Modal'
import { Field, Input, Textarea } from '../components/ui/Field'

export function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tasks } = useStore()
  const job = tasks.find((t) => t.id === id && t.kind === 'job')
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pitch, setPitch] = useState('')

  if (!job) {
    return (
      <div className="wrap py-24 text-center">
        <p className="text-[15px] font-bold text-ink-900">职位不存在或已关闭</p>
        <Link to="/tasks" className="mt-4 inline-block text-[13px] font-semibold text-brand-600">
          返回工作大厅
        </Link>
      </div>
    )
  }

  const typeLabel = workTypeLabel(job)
  const salary = splitSalary(job.salaryText)
  // 数据里项目型职位写作「预算 3万」，卡片标签已表明口径，这里去掉前缀避免「预算 预算」
  const salaryAmount = salary.amount.replace(/^预算\s*/, '')
  const similar = tasks
    .filter((t) => t.id !== job.id && t.kind === 'job' && t.categoryId === job.categoryId)
    .slice(0, 3)

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-5">
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-400 hover:text-ink-900"
          >
            <ArrowLeft size={14} /> 返回工作大厅
          </Link>
        </div>
      </div>

      <div className="wrap grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-5">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={
                  job.employmentType === 'full'
                    ? 'inline-flex items-center rounded-md bg-ink-900 px-2 py-1 text-[10.5px] font-bold tracking-wide text-white'
                    : 'inline-flex items-center rounded-md bg-brand-50 px-2 py-1 text-[10.5px] font-bold tracking-wide text-brand-700'
                }
              >
                {typeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-400">
                <CategoryIcon categoryId={job.categoryId} size={12} />
                {categoryName(job.categoryId)}
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] text-ink-400">
                <MapPin size={12} className="text-ink-300" />
                {job.city}
              </span>
              <span className="text-[11.5px] text-ink-300">{timeAgo(job.postedAt)}发布</span>
            </div>
            <h1 className="text-[26px] font-black leading-[1.3] tracking-[-0.03em] text-ink-900 sm:text-[30px]">
              {job.title}
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { icon: Wallet, label: salary.unit ? `薪资（${salary.unit}）` : '项目预算', value: salaryAmount },
              { icon: CalendarClock, label: '投递截止', value: job.deadline ?? '不限' },
              { icon: Clock3, label: '用工性质', value: typeLabel },
              { icon: MapPin, label: '城市', value: job.city ?? '不限' },
            ].map((m) => (
              <div key={m.label} className="rounded-[12px] border border-line bg-white p-3.5">
                <m.icon size={15} className="text-brand-600" />
                <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-wider text-ink-300">
                  {m.label}
                </p>
                <p className="mt-0.5 text-[13px] font-extrabold leading-snug text-ink-900">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <Card className="p-6">
            <h2 className="text-[15px] font-extrabold text-ink-900">职位说明</h2>
            <div className="mt-3.5 space-y-5">
              {(job.jd ?? [{ key: 'body' as const, title: '职位说明', body: job.description }]).map(
                (s) => (
                  <div key={s.key}>
                    {s.title && (
                      <h3 className="mb-1.5 text-[13px] font-extrabold tracking-wide text-ink-900">
                        {s.title}
                      </h3>
                    )}
                    <div className="space-y-2 text-[13.5px] leading-[1.85] text-ink-500">
                      {s.body.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                ),
              )}
            </div>

            <h3 className="mt-7 text-[13px] font-extrabold uppercase tracking-wider text-ink-900">
              相关标签
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {job.skills.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>

            {job.sourceUrl && (
              <p className="mt-7 flex flex-wrap items-center gap-1.5 border-t border-line-soft pt-4 text-[11.5px] text-ink-300">
                <ExternalLink size={12} />
                职位信息来源：OPCGBA 社区公开岗位
                <a
                  href={job.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand-600 hover:text-brand-700"
                >
                  查看原始来源
                </a>
              </p>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-[15px] font-extrabold text-ink-900">关于雇主</h2>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-brand-50 text-[16px] font-black text-brand-700">
                {(job.employerName ?? job.client.name).slice(0, 1)}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[14px] font-bold text-ink-900">
                  {job.employerName ?? job.client.name}
                  <BadgeCheck size={14} className="text-brand-600" />
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-400">
                  <span className="inline-flex items-center gap-1">
                    <Building2 size={11} className="text-ink-300" />
                    {categoryName(job.categoryId)}
                  </span>
                  <span className="text-ink-200">·</span>
                  <span>{job.client.country}</span>
                  <span className="ml-1 rounded-[4px] bg-ok-soft px-1.5 py-0.5 text-[10.5px] font-bold text-ok">
                    已交保证金
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[8px] bg-ok-soft px-3 py-2.5">
              <ShieldCheck size={14} className="mt-[2px] shrink-0 text-ok" />
              <p className="text-[11.5px] leading-relaxed text-ok">
                该雇主已完成企业实名认证。申请前请自行核实岗位真实性与薪资口径，平台不向求职者收取任何费用。
              </p>
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-[88px] lg:h-fit">
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">
              Apply now
            </p>
            <p className="mt-2 text-[22px] font-extrabold tracking-tight text-ink-900">
              {salaryAmount}
              {salary.unit && (
                <span className="ml-1 text-[13px] font-bold text-ink-400">/ {salary.unit}</span>
              )}
            </p>
            <p className="mt-1 text-[11.5px] text-ink-400">
              {typeLabel} · 截止 {job.deadline ?? '不限'}
            </p>

            <div className="mt-4 space-y-2.5 border-t border-line-soft pt-4 text-[12px]">
              <div className="flex justify-between">
                <span className="text-ink-400">用工性质</span>
                <span className="font-bold text-ink-900">{typeLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">工作城市</span>
                <span className="font-bold text-ink-900">{job.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">求职费用</span>
                <span className="font-bold text-ok">免费</span>
              </div>
            </div>

            <Button block size="lg" className="mt-5" onClick={() => setOpen(true)}>
              <Send size={15} /> 立即申请
            </Button>

            {(job.email || job.phone) && (
              <div className="mt-3 space-y-1.5 rounded-[10px] border border-line bg-canvas/60 p-3 text-[11.5px]">
                <p className="font-bold text-ink-900">直接联系雇主</p>
                {job.email && (
                  <p className="flex items-center gap-1.5 text-ink-500">
                    <Mail size={12} className="text-ink-300" />
                    <a href={`mailto:${job.email}`} className="hover:text-brand-600">
                      {job.email}
                    </a>
                  </p>
                )}
                {job.phone && (
                  <p className="flex items-center gap-1.5 text-ink-500">
                    <Phone size={12} className="text-ink-300" />
                    <a href={`tel:${job.phone}`} className="hover:text-brand-600">
                      {job.phone}
                    </a>
                  </p>
                )}
              </div>
            )}
          </Card>

          <Card className="mt-3 p-4">
            <p className="text-[12px] font-bold text-ink-900">申请建议</p>
            <ol className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-ink-400">
              <li>1. 首句写清你能解决雇主 JD 里的哪一条，不要先自我介绍。</li>
              <li>2. 附 1–2 个直接相关的作品或项目链接，比简历更快被看到。</li>
              <li>3. 港澳岗位注意粤语与英语要求，别在语言项上硬凑。</li>
            </ol>
          </Card>
        </aside>
      </div>

      {similar.length > 0 && (
        <div className="border-t border-line bg-white">
          <div className="wrap py-12">
            <h2 className="text-[18px] font-extrabold tracking-tight text-ink-900">同类职位</h2>
            <div className="mt-5 space-y-2.5">
              {similar.map((t) => (
                <Link
                  key={t.id}
                  to={`/jobs/${t.id}`}
                  className="flex items-center justify-between gap-4 rounded-[12px] border border-line p-4 transition-colors hover:border-brand-200"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[13.5px] font-bold text-ink-900">
                      <span className="truncate">{t.title}</span>
                      <Badge tone="neutral">{workTypeLabel(t)}</Badge>
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-ink-400">
                      {t.city} · {t.employerName} · 截止 {t.deadline ?? '不限'}
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] font-extrabold text-ink-900">
                    {t.salaryText}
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
        title="申请这个职位"
        desc="申请免费。提交后雇主会在你的站内消息里看到这份申请。"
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
              提交申请
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="你的姓名" required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="例如 郑好" />
            </Field>
            <Field label="联系邮箱" required>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                type="email"
              />
            </Field>
          </div>
          <Field label="求职说明" hint="写清你的相关经验、可到岗时间与期望薪资。" required>
            <Textarea
              rows={6}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="例如：我有 3 年 B 端 SaaS 销售经验，熟悉 CRM 售后支持流程，可两周内到岗…"
            />
          </Field>
          <p className="rounded-[8px] bg-brand-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-brand-800/80">
            平台只做信息撮合，不代收薪资、不向求职者收费。遇到要求付费培训或押金的，请立即举报。
          </p>
        </div>
      </Modal>

      <Modal
        open={sent}
        onClose={() => setSent(false)}
        title="申请已提交"
        desc="雇主已收到你的申请。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSent(false)}>
              继续找工作
            </Button>
            <Button onClick={() => navigate('/dashboard/messages')}>去消息页</Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-500">
          你可以在站内消息里补充作品链接。历史数据显示，附作品链接的申请被查看率约为 3.1 倍。
        </p>
      </Modal>
    </div>
  )
}
