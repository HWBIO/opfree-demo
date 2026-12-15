import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import {
  KIND_DESC,
  KIND_LABEL,
  STATUS_LABEL,
  approvedKinds,
  displayValue,
  labelOf,
  resolveActiveMember,
  stepsOf,
  statusTone,
  type KycKind,
  type KycRecord,
} from '../../lib/kyc'
import { cn, fmtDate } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button, ButtonLink } from '../../components/ui/Button'
import { KycForm } from '../../components/kyc/KycForm'

/* 会员权益：认证后解锁的能力，个人 / 企业各有侧重（收款已拆成独立认证，这里不重复） */
const PERKS: Record<KycKind, Array<[typeof Wallet, string, string]>> = {
  personal: [
    [FileCheck2, '查看详情与投标', '进入任务单 / 服务详情，投标接活'],
    [Wallet, '接单与结算', '里程碑放款、T+1 结算是单独绑卡后的能力'],
    [ShieldCheck, '争议保障', '可申请平台仲裁，平均 3 个工作日'],
    [Sparkles, '优先曝光', '专家会员排名与报价单优先展示'],
  ],
  company: [
    [FileCheck2, '发布任务单', '发布外包任务与招人岗位'],
    [Building2, '企业主页', '专属企业主页与团队协作席位'],
    [ShieldCheck, '电子合同', '在线签署服务协议与保密协议'],
    [Sparkles, '优先匹配', '需求优先推送给已认证匠人'],
  ],
}

export function Kyc() {
  const { kyc, payout, activeMember, submitKyc, reviewKyc, resetKyc, user } = useStore()
  const [kind, setKind] = useState<KycKind>('personal')
  const record = kyc[kind]

  const ok = approvedKinds(kyc)
  const bothApproved = ok.length === 2
  const current = resolveActiveMember(kyc, activeMember)
  const payoutRecord = current ? payout[current] : null

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900 md:text-[24px]">会员认证</h1>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-ink-400">
          登录只是拿到账号。完成会员认证后，才能看详情、发布任务单、投标接活。
          个人与企业两份档案同时保留，界面一次只展示一份；收款账户是独立认证，通过后再单独绑定。
        </p>
      </div>

      {/* 当前操作身份 */}
      {current && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border border-brand-100 bg-brand-50/70 px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand-800">
            <BadgeCheck size={14} className="text-brand-600" />
            当前操作身份：{KIND_LABEL[current]}
          </span>
          <span className="text-[11.5px] text-brand-800/60">
            {bothApproved ? '两档都已认证，操作行为按当前身份归属' : '另一档通过后可切换'}
          </span>
          <Link
            to="/dashboard/profile"
            className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-700 hover:underline"
          >
            {bothApproved ? '去我的档案切换' : '我的档案'}
            <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* 三层身份指示 */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
        {[
          ['游客', '只能逛列表', true],
          ['注册账号', `已登录 · ${user?.name ?? '我'}`, true],
          ['认证会员', current ? '可看详情 / 发布' : '未开通', !!current],
        ].map(([t, d, done], i) => (
          <div key={t as string} className="flex items-center gap-2">
            {i > 0 && <span className="hidden text-ink-200 sm:inline">→</span>}
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold',
                done ? 'border-line bg-white text-ink-500' : 'border-brand-200 bg-brand-50 text-brand-700',
              )}
            >
              {done ? <CheckCircle2 size={12} className="text-ok" /> : <BadgeCheck size={12} />}
              {t}
              <span className="font-normal text-ink-300">{d}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-4">
          {/* 档位切换：并存但互斥，一次只渲染一份档案 */}
          <div className="grid grid-cols-2 gap-2">
            {(['personal', 'company'] as KycKind[]).map((k) => {
              const active = kind === k
              const r = kyc[k]
              const Icon = k === 'personal' ? UserRound : Building2
              return (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  className={cn(
                    'rounded-[12px] border p-3 text-left transition-colors',
                    active
                      ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-200'
                      : 'border-line bg-white hover:border-ink-200',
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon size={13} className={active ? 'text-brand-700' : 'text-ink-300'} />
                    <p className={cn('text-[13px] font-bold', active ? 'text-brand-800' : 'text-ink-900')}>
                      {KIND_LABEL[k]}
                    </p>
                    <Badge tone={statusTone(r.status)} className="ml-auto">
                      {STATUS_LABEL[r.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-400">{KIND_DESC[k]}</p>
                </button>
              )
            })}
          </div>

          {record.status === 'none' && (
            <KycForm
              key={`${kind}-new`}
              formKey={`kyc-${kind}`}
              steps={stepsOf(kind)}
              onSubmit={(data, files) => submitKyc(kind, data, files)}
            />
          )}

          {record.status === 'rejected' && (
            <>
              <Card className="border-danger/30 bg-danger-soft/50 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle size={16} className="mt-[2px] shrink-0 text-danger" />
                  <div>
                    <p className="text-[12.5px] font-bold text-danger">{KIND_LABEL[kind]}认证被驳回</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-danger/80">
                      {record.note ?? '资料不清晰，请重新提交'}
                    </p>
                    <p className="mt-1.5 text-[11.5px] text-ink-400">
                      修改下方资料后重新提交即可，已填写内容已为你保留。
                    </p>
                  </div>
                </div>
              </Card>
              <KycForm
                key={`${kind}-redo`}
                formKey={`kyc-${kind}`}
                steps={stepsOf(kind)}
                initialData={record.data}
                initialFiles={record.files}
                onSubmit={(data, files) => submitKyc(kind, data, files)}
              />
            </>
          )}

          {record.status === 'pending' && (
            <PendingPanel
              kind={kind}
              record={record}
              onApprove={() => reviewKyc(kind, 'approved')}
              onReject={() => reviewKyc(kind, 'rejected', '证件照片边缘模糊，请重新上传清晰照片')}
            />
          )}

          {record.status === 'approved' && (
            <ApprovedPanel
              kind={kind}
              record={record}
              onReset={() => resetKyc(kind)}
              bothApproved={bothApproved}
              current={current === kind}
              payoutStatus={payout[kind].status}
            />
          )}
        </div>

        {/* 右侧栏 */}
        <aside className="space-y-3">
          <Card className="p-4">
            <p className="text-[12.5px] font-bold text-ink-900">
              认证{kind === 'personal' ? '个人' : '企业'}会员后可解锁
            </p>
            <ul className="mt-3 space-y-2.5">
              {PERKS[kind].map(([Icon, t, d]) => (
                <li key={t} className="flex items-start gap-2">
                  <Icon size={13} className="mt-[2px] shrink-0 text-brand-600" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-ink-800">{t}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* 收款账户：独立认证，单独入口 */}
          <Card className="p-4">
            <div className="flex items-center gap-1.5">
              <CreditCard size={13} className="text-brand-600" />
              <p className="text-[12px] font-bold text-ink-800">收款账户</p>
              {payoutRecord && (
                <Badge tone={statusTone(payoutRecord.status)} className="ml-auto">
                  {STATUS_LABEL[payoutRecord.status]}
                </Badge>
              )}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
              {current
                ? '与会员认证分开：先有会员身份，再绑定本人银行卡或对公账户。'
                : '会员认证通过后可单独绑定收款账户。'}
            </p>
            {current ? (
              <ButtonLink to="/dashboard/payout" variant="secondary" size="sm" className="mt-2.5 w-full">
                {payoutRecord?.status === 'approved' ? '查看收款账户' : '去绑定收款账户'}
              </ButtonLink>
            ) : (
              <p className="mt-2 text-[10.5px] font-semibold text-ink-300">需先完成会员认证</p>
            )}
          </Card>

          <Card tone="canvas" className="p-4">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-brand-600" />
              <p className="text-[12px] font-bold text-ink-800">资料怎么用</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
              证件影像仅用于身份核验，加密存储、不对其他用户展示；审核通过 90 天后自动打码归档。
              演示环境数据只存在本机浏览器。
            </p>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function PendingPanel({
  kind,
  record,
  onApprove,
  onReject,
}: {
  kind: KycKind
  record: KycRecord
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <Card className="p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-warn">
            <Clock3 size={14} /> 资料已提交，等待人工审核
          </p>
          <p className="mt-1.5 text-[12px] text-ink-400">
            提交时间 {record.submittedAt ? fmtDate(record.submittedAt.slice(0, 10)) : '—'} ·
            通常 1 个工作日内出结果，结果会同时发到站内信与邮箱。
          </p>
        </div>
        <Badge tone="warn">{STATUS_LABEL.pending}</Badge>
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          ['已提交资料', '完成', true],
          ['人工核验', '进行中', false],
          ['开通会员', '待开始', false],
        ].map(([t, s, done], i) => (
          <li
            key={t as string}
            className={cn(
              'rounded-[10px] border px-3 py-2.5',
              done
                ? 'border-ok/30 bg-ok-soft/50'
                : i === 1
                  ? 'border-warn/30 bg-warn-soft/50'
                  : 'border-line bg-white',
            )}
          >
            <p className="text-[11.5px] font-bold text-ink-800">{t}</p>
            <p className={cn('mt-0.5 text-[10.5px]', done ? 'text-ok' : i === 1 ? 'text-warn' : 'text-ink-300')}>
              {s}
            </p>
          </li>
        ))}
      </ol>

      <Summary kind={kind} record={record} />

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[10px] border border-dashed border-line bg-canvas/40 px-3 py-2.5">
        <span className="text-[11px] font-semibold text-ink-400">演示用：</span>
        <Button size="sm" onClick={onApprove}>
          模拟审核通过
        </Button>
        <Button size="sm" variant="secondary" onClick={onReject}>
          模拟驳回
        </Button>
        <span className="text-[10.5px] text-ink-300">正式环境由运营在「后台 → 用户与认证」审核</span>
      </div>
    </Card>
  )
}

function ApprovedPanel({
  kind,
  record,
  onReset,
  bothApproved,
  current,
  payoutStatus,
}: {
  kind: KycKind
  record: KycRecord
  onReset: () => void
  bothApproved: boolean
  current: boolean
  payoutStatus: KycRecord['status']
}) {
  const name = kind === 'personal' ? record.data?.realName : record.data?.companyName
  const code = `OPF-${kind === 'personal' ? 'P' : 'C'}-${(record.submittedAt ?? '2026-12-12')
    .slice(0, 10)
    .replace(/-/g, '')}`

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[16px] bg-brand-900 p-5 text-white md:p-6">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }}
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/50">
                OPFree Member
              </p>
              <p className="mt-1.5 text-[19px] font-black tracking-[-0.02em]">
                {KIND_LABEL[kind]} · {name || '—'}
              </p>
              <p className="mt-1 font-mono text-[12px] text-white/55">{code}</p>
            </div>
            <Badge tone="ok" className="bg-white/10 text-ok-soft">
              <BadgeCheck size={11} /> 已认证
            </Badge>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 text-[11.5px] text-white/60">
            <span>认证时间 {(record.reviewedAt ?? record.submittedAt ?? '').slice(0, 10) || '—'}</span>
            <span>
              身份状态{' '}
              {bothApproved
                ? current
                  ? '当前使用中'
                  : '备用身份'
                : '唯一档案'}
            </span>
            <span>收款账户 {payoutStatus === 'approved' ? '已绑定' : '未绑定'}</span>
          </div>
        </div>
      </div>

      <Summary kind={kind} record={record} />

      {/* 收款账户引导：与会员认证解耦 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-white px-4 py-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <CreditCard size={15} className="mt-[1px] shrink-0 text-brand-600" />
          <p className="text-[11.5px] leading-relaxed text-ink-400">
            {payoutStatus === 'approved'
              ? '收款账户已绑定，结算会打到这个账户。换卡需要重新审核。'
              : '收款账户单独认证：绑定本人银行卡或对公账户后才能提现与结算。'}
          </p>
        </div>
        <ButtonLink
          to="/dashboard/payout"
          size="sm"
          variant={payoutStatus === 'approved' ? 'secondary' : 'primary'}
          className="shrink-0"
        >
          {payoutStatus === 'approved' ? '查看账户' : '去绑定'}
        </ButtonLink>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-white px-4 py-3">
        <p className="text-[11.5px] leading-relaxed text-ink-400">
          认证资料变更（改名、换证件、换法人）需要重新提交审核，期间不影响已成交订单。
        </p>
        <Button size="sm" variant="secondary" onClick={onReset}>
          更新资料
        </Button>
      </div>
    </div>
  )
}

function Summary({ kind, record }: { kind: KycKind; record: KycRecord }) {
  const steps = stepsOf(kind)
  const data = record.data ?? {}
  const files = record.files ?? {}

  return (
    <dl className="mt-4 divide-y divide-line-soft rounded-[10px] border border-line bg-white px-4">
      {steps
        .filter((s) => s.key !== 'confirm')
        .flatMap((s) =>
          s.fields
            .filter((f) => f.type !== 'agree')
            .map((f) => {
              const label = labelOf(f, data)
              return (
                <div key={f.name} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[11.5px] text-ink-400">{label}</dt>
                  <dd className="min-w-0 break-all text-right text-[12px] font-semibold text-ink-900">
                    {displayValue(f, data, files)}
                  </dd>
                </div>
              )
            }),
        )}
    </dl>
  )
}
