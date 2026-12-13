import { useState } from 'react'
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Camera,
  Clock3,
  Lock,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import {
  KIND_LABEL,
  STATUS_LABEL,
  approvedKinds,
  displayValue,
  labelOf,
  payoutStepsOf,
  resolveActiveMember,
  statusTone,
  type KycKind,
  type KycRecord,
} from '../../lib/kyc'
import { cn, fmtDate } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button, ButtonLink } from '../../components/ui/Button'
import { KycForm } from '../../components/kyc/KycForm'

/**
 * 收款账户：独立认证，与会员认证解耦。
 * ── 只有已通过会员认证的档位可以绑卡（个人卡对本人实名 / 对公账户对企业全称）
 * ── 两档都认证时可以分别绑个人卡与对公账户
 */
export function Payout() {
  const { kyc, payout, activeMember, submitPayout, reviewPayout, resetPayout } = useStore()
  const ok = approvedKinds(kyc)
  const current = resolveActiveMember(kyc, activeMember)
  const [kind, setKind] = useState<KycKind>(current ?? 'personal')
  const record = payout[kind]

  if (!ok.length) {
    return (
      <div className="space-y-5">
        <Header />
        <Card className="p-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Lock size={18} />
          </span>
          <p className="mt-3 text-[14px] font-bold text-ink-900">先完成会员认证</p>
          <p className="mx-auto mt-1.5 max-w-md text-[12.5px] leading-relaxed text-ink-400">
            收款账户要核到具体的人或企业主体，所以顺序是先通过会员认证，再来绑卡。
          </p>
          <ButtonLink to="/dashboard/kyc" className="mt-4">
            去完成会员认证
          </ButtonLink>
        </Card>
      </div>
    )
  }

  const other = kind === 'personal' ? 'company' : 'personal'

  return (
    <div className="space-y-5">
      <Header />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-4">
          {/* 档位切换：只列已通过会员认证的档 */}
          {ok.length > 1 && (
            <div className="grid grid-cols-2 gap-2">
              {ok.map((k) => {
                const active = kind === k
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
                      <Icon size={13} className={cn('shrink-0', active ? 'text-brand-700' : 'text-ink-300')} />
                      <p
                        className={cn(
                          'min-w-0 truncate text-[13px] font-bold',
                          active ? 'text-brand-800' : 'text-ink-900',
                        )}
                      >
                        {k === 'personal' ? '个人卡' : '对公账户'}
                      </p>
                      <Badge
                        tone={statusTone(payout[k].status)}
                        className="ml-auto shrink-0 whitespace-nowrap"
                      >
                        {STATUS_LABEL[payout[k].status]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-400">{KIND_LABEL[k]}对应</p>
                  </button>
                )
              })}
            </div>
          )}

          {ok.length === 1 && (
            <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-line bg-white px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-800">
                <BadgeCheck size={13} className="text-brand-600" />
                {kind === 'personal' ? '个人银行卡' : '企业对公账户'}
              </span>
              <span className="text-[11.5px] text-ink-400">对应 {KIND_LABEL[kind]}认证</span>
              <Badge tone={statusTone(record.status)} className="ml-auto">
                {STATUS_LABEL[record.status]}
              </Badge>
            </div>
          )}

          {record.status === 'none' && (
            <KycForm
              key={`${kind}-new`}
              formKey={`payout-${kind}`}
              steps={payoutStepsOf(kind)}
              initialData={{
                realName: kyc.personal.data?.realName ?? '',
                companyName: kyc.company.data?.companyName ?? '',
                bankAccountName:
                  kind === 'personal'
                    ? (kyc.personal.data?.realName ?? '')
                    : (kyc.company.data?.companyName ?? ''),
              }}
              submitText="提交收款账户"
              onSubmit={(data, files) => submitPayout(kind, data, files)}
            />
          )}

          {record.status === 'rejected' && (
            <>
              <Card className="border-danger/30 bg-danger-soft/50 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle size={16} className="mt-[2px] shrink-0 text-danger" />
                  <div>
                    <p className="text-[12.5px] font-bold text-danger">收款账户被驳回</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-danger/80">
                      {record.note ?? '账户信息与实名不一致，请重新提交'}
                    </p>
                  </div>
                </div>
              </Card>
              <KycForm
                key={`${kind}-redo`}
                formKey={`payout-${kind}`}
                steps={payoutStepsOf(kind)}
                initialData={{
                  realName: kyc.personal.data?.realName ?? '',
                  companyName: kyc.company.data?.companyName ?? '',
                  bankAccountName:
                    kind === 'personal'
                      ? (kyc.personal.data?.realName ?? '')
                      : (kyc.company.data?.companyName ?? ''),
                  ...record.data,
                }}
                initialFiles={record.files}
                submitText="重新提交"
                onSubmit={(data, files) => submitPayout(kind, data, files)}
              />
            </>
          )}

          {record.status === 'pending' && (
            <Card className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-warn">
                    <Clock3 size={14} /> 账户已提交，等待核验
                  </p>
                  <p className="mt-1.5 text-[12px] text-ink-400">
                    提交时间 {record.submittedAt ? fmtDate(record.submittedAt.slice(0, 10)) : '—'} ·
                    一般 1 个工作日内完成打款验证。
                  </p>
                </div>
                <Badge tone="warn">{STATUS_LABEL.pending}</Badge>
              </div>
              <Summary kind={kind} record={record} />
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[10px] border border-dashed border-line bg-canvas/40 px-3 py-2.5">
                <span className="text-[11px] font-semibold text-ink-400">演示用：</span>
                <Button size="sm" onClick={() => reviewPayout(kind, 'approved')}>
                  模拟核验通过
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => reviewPayout(kind, 'rejected', '开户名与实名不一致，请使用本人账户')}
                >
                  模拟驳回
                </Button>
              </div>
            </Card>
          )}

          {record.status === 'approved' && (
            <ApprovedAccount kind={kind} record={record} onReset={() => resetPayout(kind)} />
          )}

          {ok.length === 1 && (
            <Card tone="canvas" className="flex items-start gap-2.5 p-3.5">
              <Lock size={13} className="mt-[2px] shrink-0 text-ink-300" />
              <p className="text-[11.5px] leading-relaxed text-ink-400">
                你只通过了{KIND_LABEL[kind]}认证，所以这里只开放
                {kind === 'personal' ? '个人银行卡' : '企业对公账户'}。
                {other === 'company' ? '需要对公账户收款，请先补企业会员认证。' : '想收个人卡，请先补个人会员认证。'}
              </p>
            </Card>
          )}
        </div>

        <aside className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-brand-600" />
              <p className="text-[12px] font-bold text-ink-800">为什么单独认证</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
              身份是「你是谁」，收款是「钱打给谁」。拆开之后，换卡不用重做实名认证，
              实名资料也不会因为换卡被反复调阅。
            </p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-1.5">
              <Camera size={13} className="text-brand-600" />
              <p className="text-[12px] font-bold text-ink-800">审核会核什么</p>
            </div>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-ink-400">
              <li>· 开户名与实名 / 企业全称是否一致</li>
              <li>· 账号与对账单是否对得上</li>
              <li>· 是否本人 / 本企业账户</li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function Header() {
  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900 md:text-[24px]">收款账户</h1>
      <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-ink-400">
        独立于会员认证的第二个认证。平台只向这里绑定的账户放款，
        所以个人卡的开户名要与实名一致，对公账户要与营业执照全称一致。
      </p>
    </div>
  )
}

function ApprovedAccount({ kind, record, onReset }: { kind: KycKind; record: KycRecord; onReset: () => void }) {
  const data = record.data ?? {}
  const account = data.bankAccount ?? ''
  const masked = account.length > 4 ? `•••• •••• ${account.slice(-4)}` : account

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[16px] bg-brand-900 p-5 text-white md:p-6">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'radial-gradient(90% 120% at 100% 0%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 60%)',
          }}
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/50">
                Payout Account
              </p>
              <p className="mt-1.5 text-[19px] font-black tracking-[-0.02em]">
                {kind === 'personal' ? '个人银行卡' : '企业对公账户'}
              </p>
              <p className="mt-1 text-[12.5px] text-white/70">{data.bankAccountName || '—'}</p>
            </div>
            <Badge tone="ok" className="bg-white/10 text-ok-soft">
              <BadgeCheck size={11} /> 已绑定
            </Badge>
          </div>
          <p className="mt-5 font-mono text-[17px] tracking-[0.12em] text-white/85">{masked || '—'}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-white/55">
            <span>
              {data.bankName ?? '—'} {data.bankBranch ? `· ${data.bankBranch}` : ''}
            </span>
            <span>{data.currency ?? '—'}</span>
            <span>绑定于 {(record.reviewedAt ?? record.submittedAt ?? '').slice(0, 10) || '—'}</span>
          </div>
        </div>
      </div>

      <Summary kind={kind} record={record} />

      <div className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-white px-4 py-3">
        <p className="text-[11.5px] leading-relaxed text-ink-400">
          换卡或换开户行需要重新审核，审核期间用旧账户结算，不影响已托管订单。
        </p>
        <Button size="sm" variant="secondary" onClick={onReset}>
          更换账户
        </Button>
      </div>
    </div>
  )
}

function Summary({ kind, record }: { kind: KycKind; record: KycRecord }) {
  const steps = payoutStepsOf(kind)
  const data = record.data ?? {}
  const files = record.files ?? {}

  return (
    <dl className="mt-4 divide-y divide-line-soft rounded-[10px] border border-line bg-white px-4">
      {steps.flatMap((s) =>
        s.fields
          .filter((f) => f.type !== 'agree' && f.name !== 'realName' && f.name !== 'companyName')
          .map((f) => (
            <div key={f.name} className="flex items-start justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-[11.5px] text-ink-400">{labelOf(f, data)}</dt>
              <dd className="min-w-0 break-all text-right text-[12px] font-semibold text-ink-900">
                {f.name === 'bankAccount'
                  ? '•••• ••••'
                  : f.name === 'bankAccountConfirm'
                    ? '与银行账号一致'
                    : displayValue(f, data, files)}
              </dd>
            </div>
          )),
      )}
    </dl>
  )
}
