import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import {
  KIND_DESC,
  KIND_LABEL,
  STATUS_LABEL,
  approvedKinds,
  resolveActiveMember,
  statusTone,
  type KycKind,
} from '../../lib/kyc'
import { cn, fmtDate } from '../../lib/utils'
import { Badge, Card } from '../../components/ui/primitives'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'

/**
 * 我的档案：账号信息 + 会员身份切换 + 收款账户入口。
 * ── 个人 / 企业两档都通过后，这里手动切换「当前操作身份」
 * ── 站点头像弹窗里也有同一个切换入口，共享 store.activeMember
 */
export function Profile() {
  const { user, kyc, payout, activeMember, setActiveMember } = useStore()
  const ok = approvedKinds(kyc)
  const current = resolveActiveMember(kyc, activeMember)
  const [flash, setFlash] = useState<string | null>(null)

  const pick = (kind: KycKind) => {
    setActiveMember(kind)
    setFlash(`已切换到${KIND_LABEL[kind]}，之后的发布与结算都按这个身份记录`)
    window.setTimeout(() => setFlash(null), 2800)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900 md:text-[24px]">我的档案</h1>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-ink-400">
          账号信息、会员身份与收款账户都在这里。个人与企业可以同时认证，但同一时刻只有一个「当前操作身份」。
        </p>
      </div>

      {/* 账号卡 */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Portrait name={user?.name ?? '访客'} size={58} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[17px] font-black tracking-[-0.02em] text-ink-900">{user?.name ?? '未登录'}</p>
              {current ? (
                <Badge tone="ok">
                  <BadgeCheck size={11} /> {KIND_LABEL[current]}
                </Badge>
              ) : (
                <Badge tone="neutral">未认证</Badge>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-400">
              <span className="inline-flex items-center gap-1">
                <Mail size={12} className="text-ink-300" /> {user?.email ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="text-ink-300" /> {user?.country ?? '—'}
              </span>
              <span>@{user?.username ?? '—'}</span>
              <span>加入于 {user?.joinedAt ? fmtDate(user.joinedAt) : '—'}</span>
            </div>
          </div>
          <Link
            to={`/u/${user?.username ?? 'zhenghao'}`}
            className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-brand-700 hover:underline"
          >
            查看公开主页 <ArrowRight size={12} />
          </Link>
        </div>
      </Card>

      {/* 会员身份 */}
      <div>
        <div className="mb-2.5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[13.5px] font-bold text-ink-900">会员身份</p>
            <p className="mt-0.5 text-[11.5px] text-ink-400">
              {ok.length > 1
                ? '两档都已认证。切换只影响「以谁的身份证做事」，不影响已有订单。'
                : '个人与企业分别认证，通过后可并存并随时切换。'}
            </p>
          </div>
          <ButtonLink to="/dashboard/kyc" variant="secondary" size="sm" className="shrink-0">
            会员认证
          </ButtonLink>
        </div>

        {flash && (
          <div className="mb-2.5 flex items-center gap-2 rounded-[10px] border border-ok/30 bg-ok-soft/60 px-3 py-2 text-[12px] font-semibold text-ok">
            <CheckCircle2 size={13} /> {flash}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {(['personal', 'company'] as KycKind[]).map((k) => {
            const r = kyc[k]
            const isCurrent = current === k
            const Icon = k === 'personal' ? UserRound : Building2
            const name = k === 'personal' ? r.data?.realName : r.data?.companyName
            return (
              <Card
                key={k}
                className={cn('p-4', isCurrent && 'border-brand-300 ring-1 ring-brand-100')}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]',
                        isCurrent ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600',
                      )}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink-900">{KIND_LABEL[k]}</p>
                      <p className="truncate text-[11px] text-ink-400">{name || KIND_DESC[k]}</p>
                    </div>
                  </div>
                  <Badge tone={statusTone(r.status)}>{STATUS_LABEL[r.status]}</Badge>
                </div>

                <div className="mt-3">
                  {r.status === 'approved' ? (
                    isCurrent ? (
                      <div className="flex h-8 items-center gap-1.5 rounded-[8px] bg-brand-50 px-2.5 text-[11.5px] font-bold text-brand-700">
                        <CheckCircle2 size={12} /> 当前操作身份
                      </div>
                    ) : (
                      <Button size="sm" variant="secondary" block className="h-8" onClick={() => pick(k)}>
                        切换到这个身份
                      </Button>
                    )
                  ) : r.status === 'pending' ? (
                    <div className="flex items-center gap-1.5 rounded-[8px] bg-warn-soft/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-warn">
                      <Clock3 size={12} /> 审核中，出结果后可切换
                    </div>
                  ) : (
                    <Link
                      to="/dashboard/kyc"
                      className="flex items-center justify-between rounded-[8px] border border-line px-2.5 py-1.5 text-[11.5px] font-semibold text-ink-600 transition-colors hover:border-brand-200 hover:text-brand-700"
                    >
                      {r.status === 'rejected' ? '被驳回，去修改' : '去完成认证'}
                      <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* 收款账户 */}
      <div>
        <div className="mb-2.5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[13.5px] font-bold text-ink-900">收款账户</p>
            <p className="mt-0.5 text-[11.5px] text-ink-400">
              独立于会员认证。绑定后才能提现与结算，换卡需重新审核。
            </p>
          </div>
          <ButtonLink to="/dashboard/payout" variant="secondary" size="sm" className="shrink-0">
            管理
          </ButtonLink>
        </div>

        <Card className="p-4">
          {current ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-brand-50 text-brand-600">
                <CreditCard size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-bold text-ink-900">
                  {current === 'personal' ? '个人银行卡' : '企业对公账户'}
                </p>
                <p className="mt-0.5 text-[11.5px] text-ink-400">
                  {payout[current].status === 'approved'
                    ? `${payout[current].data?.bankName ?? '—'} · ${payout[current].data?.bankAccountName ?? '—'}`
                    : '尚未绑定，结算前需要完成核验'}
                </p>
              </div>
              <Badge tone={statusTone(payout[current].status)}>{STATUS_LABEL[payout[current].status]}</Badge>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[12px] text-ink-400">
              <Lock size={13} className="text-ink-300" />
              通过会员认证后可绑定收款账户。
            </div>
          )}
        </Card>
      </div>

      {/* 账号安全 */}
      <Card tone="canvas" className="p-4">
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={13} className="text-brand-600" />
          <p className="text-[12px] font-bold text-ink-800">账号安全</p>
        </div>
        <div className="mt-2 grid gap-2 text-[11.5px] text-ink-400 sm:grid-cols-2">
          <p>登录方式：邮箱 + 密码（注册时已设密码，验证码仅用于注册与找回）</p>
          <p>认证资料：仅用于核验，不对其他用户展示</p>
        </div>
      </Card>

      <p className="text-[11px] text-ink-300">
        演示环境：身份切换与认证状态保存在本机浏览器，换浏览器或清缓存后重置。
      </p>
    </div>
  )
}
