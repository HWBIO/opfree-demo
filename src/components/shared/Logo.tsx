import { Link } from 'react-router-dom'
import { asset } from '../../lib/asset'
import { cn } from '../../lib/utils'

const LOCKUP = {
  /** 浅底：深蓝字标 + 青绿 Free */
  dark: asset('/brand/opfree-lockup.png?v=2'),
  /** 深底：白字 OP + 青绿 Free + 彩色图形 */
  light: asset('/brand/opfree-lockup-light.png?v=2'),
}

const MARK = asset('/brand/opfree-mark.png?v=2')

/**
 * 品牌字标。图形本身就是字母 O，后面是 PFree —— 所以整枚 logo 读作 OPFree。
 * height 为视觉高度（px），宽度按原比例自动。
 */
export function Logo({
  variant = 'dark',
  height = 26,
  to = '/',
  className,
  label,
}: {
  variant?: 'dark' | 'light'
  height?: number
  to?: string | null
  className?: string
  label?: string
}) {
  const img = (
    <img
      src={LOCKUP[variant]}
      alt="OPFree"
      height={height}
      style={{ height }}
      className="block w-auto shrink-0 select-none"
      draggable={false}
    />
  )

  const body = (
    <span className="inline-flex items-center gap-2.5">
      {img}
      {label && (
        <span
          className={cn(
            'text-[10px] font-bold uppercase tracking-[0.18em]',
            variant === 'light' ? 'text-white/40' : 'text-ink-300',
          )}
        >
          {label}
        </span>
      )}
    </span>
  )

  if (!to) return <span className={cn('inline-flex items-center', className)}>{body}</span>

  return (
    <Link to={to} aria-label="OPFree" className={cn('inline-flex items-center', className)}>
      {body}
    </Link>
  )
}

/** 仅图形（方形/圆形头像位、favicon、加载页） */
export function LogoMark({
  size = 28,
  className,
  tile,
}: {
  size?: number
  className?: string
  tile?: boolean
}) {
  const img = (
    <img
      src={MARK}
      alt="OPFree"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block select-none object-contain"
      draggable={false}
    />
  )
  if (!tile) return <span className={cn('inline-flex', className)}>{img}</span>
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-[8px] bg-white ring-1 ring-line',
        className,
      )}
      style={{ padding: Math.max(3, Math.round(size * 0.16)) }}
    >
      {img}
    </span>
  )
}
