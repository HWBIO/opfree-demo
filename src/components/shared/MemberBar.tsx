import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock3, LockKeyhole } from 'lucide-react'
import { useStore } from '../../lib/store'
import { memberOf, pendingKindOf } from '../../lib/kyc'
import { Button } from '../ui/Button'

/**
 * 全局会员催办条：已登录但未认证时，除「关于我们」外的所有页面底部常驻。
 * ── 与首页 BottomPromoBar（猪八戒双入口）互斥：本条出现时不渲染那条。
 * ── 已认证 → 隐藏；审核中 → 换成「查看进度」形态，避免用户以为没提交。
 * ── 不做关闭：催办的目的就是让人去认证，关掉等于放弃转化。
 */
const HIDDEN_PREFIX = ['/about', '/login', '/register', '/admin', '/dashboard/kyc']

export function useMemberBarState() {
  const { user, kyc } = useStore()
  const { pathname } = useLocation()

  const hiddenPath = HIDDEN_PREFIX.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const isMember = !!memberOf(kyc)
  const pending = !!pendingKindOf(kyc)

  return { visible: !!user && !isMember && !hiddenPath, pending }
}

export function MemberBar() {
  const { visible, pending } = useMemberBarState()
  const navigate = useNavigate()

  if (!visible) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[900] px-2.5 pb-2.5 md:px-6 md:pb-4">
      <div className="pointer-events-auto mx-auto flex max-w-[1190px] items-center gap-2.5 rounded-[12px] border border-brand-100 bg-brand-50/95 px-3 py-2.5 shadow-[0_10px_36px_-14px_rgba(2,42,103,0.38)] backdrop-blur-sm md:gap-4 md:px-5 md:py-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 ring-1 ring-brand-100 md:h-9 md:w-9">
          {pending ? <Clock3 size={15} /> : <LockKeyhole size={15} />}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-extrabold leading-tight text-brand-800 md:text-[13.5px]">
            {pending ? '会员认证审核中' : '你还没有完成会员认证'}
          </p>
          <p className="mt-1 line-clamp-2 text-[10.5px] leading-[1.3] text-brand-800/65 md:text-[11.5px]">
            {pending
              ? '资料已提交，审核通过后即解锁全部服务'
              : '认证成为会员，解锁本平台全部服务'}
          </p>
        </div>

        <Button
          size="sm"
          variant={pending ? 'secondary' : 'primary'}
          className="h-8 shrink-0 px-2.5 text-[11.5px] md:h-9 md:px-4 md:text-[13px]"
          onClick={() => navigate('/dashboard/kyc')}
        >
          {pending ? '查看进度' : '完成会员认证'}
          {!pending && <ArrowRight size={13} />}
        </Button>
      </div>
    </div>
  )
}
