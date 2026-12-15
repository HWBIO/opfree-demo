import type { ReactNode } from 'react'
import { Info, Search, Star, X } from 'lucide-react'
import { cn, initials } from '../../lib/utils'

/* ── 卡片：白底 + 1px 淡边框 + 16px 圆角，几乎无阴影 ── */
export function Card({
  className,
  children,
  hover,
  tone = 'white',
  as: As = 'div',
}: {
  className?: string
  children: ReactNode
  hover?: boolean
  tone?: 'white' | 'ink' | 'brand' | 'canvas'
  as?: 'div' | 'article' | 'section' | 'li'
}) {
  const tones = {
    white: 'border-line bg-white',
    ink: 'border-ink-900 bg-ink-900 text-white',
    brand: 'border-brand-100 bg-brand-50/60',
    canvas: 'border-line bg-canvas/60',
  }
  return (
    <As
      className={cn(
        'rounded-[16px] border',
        tones[tone],
        hover &&
          'transition-all duration-200 hover:border-brand-200 hover:shadow-[0_8px_28px_-16px_rgba(2,42,103,0.18)]',
        className,
      )}
    >
      {children}
    </As>
  )
}

/* ── 标签 ── */
type Tone = 'brand' | 'ink' | 'sky' | 'ok' | 'warn' | 'danger' | 'neutral'

const toneStyles: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-700 border-brand-100',
  ink: 'bg-ink-900 text-white border-ink-900',
  sky: 'bg-sky-50 text-sky-600 border-sky-100',
  ok: 'bg-ok-soft text-ok border-transparent',
  warn: 'bg-warn-soft text-warn border-transparent',
  danger: 'bg-danger-soft text-danger border-transparent',
  neutral: 'bg-white text-ink-500 border-line',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-[3px] text-[11.5px] font-semibold leading-none',
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-line bg-white px-2 py-[3px] text-[11.5px] font-medium text-ink-400">
      {children}
    </span>
  )
}

export function Dot({ tone = 'ok' }: { tone?: 'ok' | 'warn' | 'danger' | 'neutral' }) {
  const map = {
    ok: 'bg-ok',
    warn: 'bg-warn',
    danger: 'bg-danger',
    neutral: 'bg-ink-300',
  }
  return <span className={cn('inline-block h-1.5 w-1.5 rounded-full', map[tone])} />
}

/* ── 评分 ── */
export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-[2px]">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={0}
          className={i <= Math.round(value) ? 'fill-flame-400' : 'fill-line'}
        />
      ))}
    </span>
  )
}

/* ── 头像：首字母 + 品牌浅蓝底 ── */
export function Avatar({
  name,
  size = 40,
  tone = 'brand',
}: {
  name: string
  size?: number
  tone?: 'brand' | 'ink' | 'soft'
}) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 border-brand-100',
    ink: 'bg-ink-900 text-white border-ink-900',
    soft: 'bg-canvas text-ink-600 border-line',
  }
  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full border font-bold',
          tones[tone],
        )}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {initials(name)}
      </span>
    </span>
  )
}

/* ── 进度条 ── */
export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line-soft', className)}>
      <div
        className="h-full rounded-full bg-brand-600 transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

/* ── 空态 ── */
export function EmptyState({
  icon,
  title,
  desc,
  action,
}: {
  icon?: ReactNode
  title: string
  desc?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-line bg-canvas/60 px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink-300 ring-1 ring-line">
          {icon}
        </div>
      )}
      <p className="text-[15px] font-bold text-ink-900">{title}</p>
      {desc && <p className="mt-1.5 max-w-sm text-[13px] text-ink-400">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ── 区块标题：eyebrow + 大标题 + 副标题（flcopc 版式） ── */
export function SectionHeading({
  eyebrow,
  title,
  desc,
  align = 'left',
  action,
  /** 默认按 .eyebrow 强制大写；需要保留原样（如小写 all jobs）时传 none */
  eyebrowCase = 'upper',
}: {
  eyebrow?: string
  title: string
  desc?: string
  align?: 'left' | 'center'
  action?: ReactNode
  eyebrowCase?: 'upper' | 'none'
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center' && 'items-center text-center',
        !!action && 'sm:flex-row sm:items-end sm:justify-between',
      )}
    >
      <div className={cn(align === 'center' && 'max-w-2xl')}>
        {eyebrow && (
          <span
            className="eyebrow mb-3 block"
            style={eyebrowCase === 'none' ? { textTransform: 'none' } : undefined}
          >
            {eyebrow}
          </span>
        )}
        <h2 className="text-[26px] font-extrabold tracking-[-0.025em] text-ink-900 sm:text-[32px]">
          {title}
        </h2>
        {desc && (
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-400">{desc}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* ── 频道页标题（尺寸自适应）──
   PC（≥768）：eyebrow 英文 + 30px 中文大标题 + 辅助说明，保持原版式。
   mobile（<768）：英文 eyebrow 隐藏（中英互斥，只留中文）、标题缩到 21px、辅助说明整条不渲染，
   以此压缩页头高度，把首屏让给内容。 */
export function ChannelTitle({
  eyebrow,
  title,
  desc,
  icon,
  className,
  /** 默认按 .eyebrow 强制大写；需要保留原样（如小写 all jobs）时传 none */
  eyebrowCase = 'upper',
  /** eyebrow 脱离文档流悬浮在标题上方：与搜索框同一行时，居中只按大标题算 */
  eyebrowFloat = false,
}: {
  eyebrow: string
  title: ReactNode
  desc?: ReactNode
  icon?: ReactNode
  className?: string
  eyebrowCase?: 'upper' | 'none'
  eyebrowFloat?: boolean
}) {
  return (
    /* 频道说明默认收起，悬停标题（或右侧 ⓘ）时以浮层形式展开：
       绝对定位，不参与文档流 —— 页头高度恒定，移动端也不多占一屏 */
    <div
      className={cn(
        'group/channel pointer-events-none relative w-fit max-w-full',
        className,
      )}
    >
      {/* .eyebrow 自身声明了 display:inline-block 且与 utilities 同层，
          直接给它加 hidden 会被覆盖，所以用外层 div 收起 */}
      <div className={cn('hidden md:block', eyebrowFloat && 'absolute -top-8')}>
        <span
          className="eyebrow whitespace-nowrap"
          style={eyebrowCase === 'none' ? { textTransform: 'none' } : undefined}
        >
          {eyebrow}
        </span>
      </div>

      <h1
        className={cn(
          'pointer-events-auto flex items-center gap-2.5 text-[21px] font-black leading-tight tracking-[-0.03em] text-ink-900 md:text-[30px]',
          !eyebrowFloat && 'md:mt-3',
        )}
      >
        {icon}
        <span className="min-w-0">{title}</span>
        {desc && (
          <Info
            size={15}
            strokeWidth={2.4}
            aria-hidden
            className="mt-1 shrink-0 text-ink-200 transition-colors duration-200 group-hover/channel:text-brand-500"
          />
        )}
      </h1>

      {desc && (
        /* 外层只负责定位与命中区：pt-2.5 把「标题→浮层」的间隙也纳入 hover 范围，
           鼠标从标题滑到浮层不会中途掉出 group 导致浮层闪没 */
        <div
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-40 hidden w-[min(32rem,calc(100vw-3rem))] pt-2.5 group-hover/channel:pointer-events-auto md:block"
        >
          <div className="relative translate-y-1 rounded-[12px] border border-line bg-white px-4 py-3 text-[13px] leading-[1.75] text-ink-500 opacity-0 shadow-[0_20px_48px_-18px_rgba(2,42,103,0.38)] transition-all duration-200 ease-out group-hover/channel:translate-y-0 group-hover/channel:opacity-100">
            {/* 指向标题的小箭头，说明这块是标题的注脚而不是独立浮层 */}
            <span className="absolute -top-[5px] left-7 h-2 w-2 rotate-45 border-l border-t border-line bg-white" />
            {desc}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * 频道页头：标题在左、搜索框在右（搜索可选），两者同一行且垂直中线对齐。
 * 服务市场 / 工作大厅 / 专家会员 / 参加活动 / OPC 资讯共用同一套位置与尺寸 —— 移动端只吃一行高度，
 * 无搜索框的频道用 min-h-10 / md:min-h-11 占住与搜索框等高的行盒，保证各频道标题与筛选胶囊纵向对齐。
 */
export function ChannelHead({
  eyebrow,
  title,
  desc,
  eyebrowCase = 'upper',
  search,
}: {
  eyebrow: string
  title: ReactNode
  desc?: ReactNode
  eyebrowCase?: 'upper' | 'none'
  search?: ReactNode
}) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 md:min-h-11 md:gap-6">
      <ChannelTitle
        eyebrow={eyebrow}
        eyebrowCase={eyebrowCase}
        eyebrowFloat
        title={title}
        desc={desc}
      />
      {search && <div className="relative min-w-0 flex-1 md:max-w-[26rem]">{search}</div>}
    </div>
  )
}

/**
 * 频道搜索框：三个频道共用一套外观与交互。
 * 输入即时过滤，回车提交（写 URL），有值时右侧出现清除键。
 */
export function ChannelSearch({
  value,
  onChange,
  onSubmit,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  /** 回车与清除时触发，直接拿到最新值，避免读到未更新的 state */
  onSubmit?: (value: string) => void
  placeholder?: string
}) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300"
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit?.(value)
        }}
        placeholder={placeholder}
        className="h-10 w-full rounded-[10px] border border-line bg-white pl-10 pr-9 text-[13.5px] text-ink-900 placeholder:text-ink-300 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100 md:h-11"
      />
      {value && (
        <button
          type="button"
          aria-label="清除搜索"
          onClick={() => {
            onChange('')
            onSubmit?.('')
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-300 transition-colors hover:text-ink-700"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = 'plain',
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  tone?: 'plain' | 'brand' | 'ink'
}) {
  const tones = {
    plain: 'bg-white border-line text-ink-900',
    brand: 'bg-brand-50 border-brand-100 text-brand-800',
    ink: 'bg-ink-900 border-ink-900 text-white',
  }
  return (
    <div className={cn('rounded-[16px] border p-5', tones[tone])}>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'text-[12px] font-semibold tracking-wide',
            tone === 'ink' ? 'text-white/60' : 'text-ink-400',
          )}
        >
          {label}
        </span>
        {icon && (
          <span className={tone === 'ink' ? 'text-white/40' : 'text-brand-500'}>{icon}</span>
        )}
      </div>
      <p className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight">{value}</p>
      {hint && (
        <p className={cn('mt-1 text-[12px]', tone === 'ink' ? 'text-white/50' : 'text-ink-300')}>
          {hint}
        </p>
      )}
    </div>
  )
}
