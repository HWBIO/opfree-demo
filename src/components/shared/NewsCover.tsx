import { useState, type CSSProperties } from 'react'
import { FileText, Newspaper, Quote } from 'lucide-react'
import { NEWS_KIND_LABEL, type NewsItem } from '../../lib/news'
import { cn } from '../../lib/utils'

/**
 * 资讯列表缩略图。
 * - 有 `cover`（如置顶的项目访谈用 36 氪原文图）→ 直接铺图，加载失败自动回落占位封面
 * - 没有图（政策原文 / 其余转载）→ 按内容类型生成品牌渐变 + 图标 + 关键词的占位封面，
 *   保证列表「图 + 标 + 导语」版式整齐，不出现破图或空白格。
 * 根节点带 `@container`，文案随缩略图尺寸（移动端 104px / 桌面 168px / 置顶大图）自适应。
 */

const THEME: Record<
  NewsItem['kind'],
  { bg: string; icon: typeof FileText; glow: string }
> = {
  policy: { bg: 'from-brand-500 via-brand-600 to-brand-900', icon: FileText, glow: 'bg-sky-400/35' },
  interview: { bg: 'from-flame-400 via-flame-500 to-brand-800', icon: Quote, glow: 'bg-amber-300/35' },
  industry: { bg: 'from-[#1f3a5f] via-[#16305a] to-brand-900', icon: Newspaper, glow: 'bg-flame-400/30' },
}

export function NewsCover({
  item,
  className,
  imgClassName,
  imgStyle,
  eager,
}: {
  item: NewsItem
  className?: string
  /** 图片的 object-position 等微调（置顶大图用） */
  imgClassName?: string
  imgStyle?: CSSProperties
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const theme = THEME[item.kind]
  const Icon = theme.icon
  const showImg = Boolean(item.cover) && !failed

  // 占位封面的关键词：政策用城市（城市标签只给政策），其余跳过「访谈 / 行业观察」这类同义标签取真正的主题词
  const GENERIC = new Set(['访谈', '项目访谈', '行业观察', '政策原文'])
  const keyword =
    item.kind === 'policy'
      ? item.city
      : (item.tags.find((t) => !GENERIC.has(t)) ?? item.sourceName ?? item.issuer)

  return (
    <div className={cn('@container relative isolate h-full w-full overflow-hidden bg-brand-800', className)}>
      {showImg ? (
        <img
          src={item.cover}
          alt={item.title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          style={imgStyle}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]',
            imgClassName,
          )}
        />
      ) : (
        <div className={cn('absolute inset-0 bg-gradient-to-br', theme.bg)}>
          {/* 细网格 + 两团柔光，纯 CSS，不依赖任何图片 */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
              backgroundSize: '22px 22px',
              maskImage: 'radial-gradient(120% 100% at 100% 0%, #000 20%, transparent 78%)',
              WebkitMaskImage: 'radial-gradient(120% 100% at 100% 0%, #000 20%, transparent 78%)',
            }}
          />
          <span aria-hidden className={cn('absolute -right-6 -top-8 h-24 w-24 rounded-full blur-2xl', theme.glow)} />
          <Icon
            aria-hidden
            strokeWidth={1.3}
            className="absolute -bottom-2 -right-1.5 h-10 w-10 text-white/20 @min-[150px]:h-16 @min-[150px]:w-16"
          />

          <div className="relative flex h-full flex-col justify-between p-2 @min-[150px]:p-3">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-white/70 @min-[150px]:text-[10px]">
              {NEWS_KIND_LABEL[item.kind]}
            </span>
            <span className="line-clamp-2 text-[11px] font-black leading-[1.25] tracking-[-0.01em] text-white @min-[150px]:text-[15px]">
              {keyword}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
