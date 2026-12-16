import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, ShieldCheck, UserCheck, Wallet } from 'lucide-react'
import { useStore } from '../../lib/store'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

const DEFAULT_POINTS: Array<[typeof ShieldCheck, string]> = [
  [ShieldCheck, '资金全程托管，订单、里程碑与验收记录随时可查'],
  [UserCheck, '认证会员实名信息、作品集与历史评价完整可见'],
  [Wallet, '价格、时间安排与联系方式仅对登录用户开放'],
]

/**
 * 登录拦截：除「关于我们」外，四个频道的详情页与「发布任务单」只对登录用户开放。
 * 未登录时用对话框拦住，关闭对话框等同于退回退路页，登录后回到原本要访问的地址。
 */
export function RequireLogin({
  children,
  backTo,
  channel,
  title = '登录后查看详情',
  desc = '这个页面需要登录账号才能访问。',
  body,
  points = DEFAULT_POINTS,
}: {
  children: ReactNode
  /** 关闭弹窗时的退路，一般是该频道列表页 */
  backTo: string
  /** 频道名，用于弹窗文案 */
  channel: string
  /** 弹窗标题，默认面向「看详情」场景 */
  title?: string
  /** 弹窗副标题 */
  desc?: string
  /** 弹窗正文段，默认面向「看详情」场景 */
  body?: string
  /** 三条说明，可整体替换 */
  points?: Array<[typeof ShieldCheck, string]>
}) {
  const { user } = useStore()
  const location = useLocation()
  const navigate = useNavigate()

  if (user) return <>{children}</>

  const next = encodeURIComponent(location.pathname)

  return (
    <div className="min-h-[calc(100vh-64px)] bg-canvas/30">
      <Modal
        open
        onClose={() => navigate(backTo)}
        title={title}
        desc={desc}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => navigate(backTo)}>
              {backTo === '/' ? '回到首页' : '返回列表'}
            </Button>
            <Button onClick={() => navigate(`/login?next=${next}`)}>
              去登录
              <ArrowRight size={15} />
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
            <LockKeyhole size={19} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] leading-relaxed text-ink-500">
              {body ?? `「${channel}」里的每一个详情页，都关联着真实的人、真实的价格与真实的托管资金——所以需要先确认你是谁。`}
            </p>
            <ul className="mt-3.5 space-y-2.5">
              {points.map(([Icon, text]) => (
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
