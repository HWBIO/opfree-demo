import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Clock3, FileCheck2, LockKeyhole, ShieldCheck, Wallet } from 'lucide-react'
import { useStore } from '../../lib/store'
import { approvedKinds, pendingKindOf } from '../../lib/kyc'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { RequireLogin } from './LoginGate'

const POINTS: Array<[typeof ShieldCheck, string]> = [
  [FileCheck2, '详情里有真实报价、交付周期与联系方式，只对已认证会员开放'],
  [ShieldCheck, '发布任务单涉及托管资金，需要能追溯到具体的人或企业'],
  [Wallet, '认证一次即可，收款账户随后单独绑定，不用重复填实名'],
]

/**
 * 会员闸门：未登录 → 先登录；已登录但未认证 → 引导去做会员认证。
 * ── 用于任务 / 服务 / 职位详情页与「发布任务单」
 * ── 审核中的用户给「查看审核进度」，不让他们以为卡住了
 */
export function RequireMember({
  children,
  backTo,
  channel,
  title,
  body,
  loginTitle = '登录后查看详情',
  loginDesc = '这个页面需要登录账号才能访问。',
  loginBody,
  loginPoints,
}: {
  children: ReactNode
  backTo: string
  channel: string
  /** 已登录但未认证时的弹窗标题 */
  title?: string
  /** 已登录未认证时的正文，默认面向「看详情」场景 */
  body?: string
  loginTitle?: string
  loginDesc?: string
  loginBody?: string
  loginPoints?: Array<[typeof ShieldCheck, string]>
}) {
  const { user, kyc } = useStore()
  const location = useLocation()
  const navigate = useNavigate()

  if (!user) {
    return (
      <RequireLogin
        backTo={backTo}
        channel={channel}
        title={loginTitle}
        desc={loginDesc}
        body={loginBody}
        points={loginPoints}
      >
        {children}
      </RequireLogin>
    )
  }

  if (approvedKinds(kyc).length) return <>{children}</>

  const pending = !!pendingKindOf(kyc)
  const next = encodeURIComponent(location.pathname)

  return (
    <div className="min-h-[calc(100vh-64px)] bg-canvas/30">
      <Modal
        open
        onClose={() => navigate(backTo)}
        title={title ?? `${channel}只对会员开放`}
        desc="登录只是拿到账号，完成会员认证后才会打开这里。"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => navigate(backTo)}>
              {backTo === '/' ? '回到首页' : '返回列表'}
            </Button>
            <Button onClick={() => navigate(`/dashboard/kyc?next=${next}`)}>
              {pending ? '查看审核进度' : '完成会员认证'}
              <ArrowRight size={15} />
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
            {pending ? <Clock3 size={19} /> : <LockKeyhole size={19} />}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] leading-relaxed text-ink-500">
              {pending
                ? '你的会员认证资料已经提交，正在人工审核（通常 1 个工作日内出结果）。审核通过后这里会自动打开。'
                : (body ??
                  `「${channel}」里的详情关联着真实报价、交付周期与托管资金，所以要先确认你是谁、是不是会员。`)}
            </p>
            <ul className="mt-3.5 space-y-2.5">
              {POINTS.map(([Icon, text]) => (
                <li key={text} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-400">
                  <Icon size={13} className="mt-[3px] shrink-0 text-brand-600/70" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/** 会员徽标：列表页显示「会员专享」时复用 */
export function MemberChip({ label = '会员专享' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand-700">
      <BadgeCheck size={10} />
      {label}
    </span>
  )
}
