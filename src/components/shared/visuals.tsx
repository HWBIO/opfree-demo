import {
  Bot,
  Briefcase,
  Code2,
  Film,
  Palette,
  PenLine,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import { categories } from '../../lib/mock'
import type { CoverTone, EventCoverTone } from '../../lib/types'
import { useState } from 'react'
import { cn } from '../../lib/utils'

const iconMap: Record<string, LucideIcon> = {
  palette: Palette,
  code: Code2,
  bot: Bot,
  pen: PenLine,
  film: Film,
  trend: TrendingUp,
  briefcase: Briefcase,
}

export function CategoryIcon({
  categoryId,
  size = 18,
  className,
}: {
  categoryId: string
  size?: number
  className?: string
}) {
  const cat = categories.find((c) => c.id === categoryId)
  const Icon = iconMap[cat?.icon ?? 'palette'] ?? Palette
  return <Icon size={size} className={className} strokeWidth={1.7} />
}

export function categoryName(id: string) {
  return categories.find((c) => c.id === id)?.name ?? '其他'
}

const tones: Record<CoverTone, { bg: string; icon: string; chip: string }> = {
  blue: {
    bg: 'linear-gradient(140deg, #F4F8FC 0%, #D2DFEE 100%)',
    icon: 'text-brand-600',
    chip: 'bg-white/80 text-brand-700',
  },
  ink: {
    bg: 'linear-gradient(140deg, #022A67 0%, #12457F 100%)',
    icon: 'text-white/85',
    chip: 'bg-white/12 text-white/85',
  },
  sky: {
    bg: 'linear-gradient(140deg, #F2FBFF 0%, #C8E7F8 100%)',
    icon: 'text-sky-600',
    chip: 'bg-white/80 text-sky-600',
  },
  slate: {
    bg: 'linear-gradient(140deg, #F5F8FB 0%, #DAE4EF 100%)',
    icon: 'text-ink-600',
    chip: 'bg-white/80 text-ink-600',
  },
  indigo: {
    bg: 'linear-gradient(140deg, #FFF6F0 0%, #F9D6C0 100%)',
    icon: 'text-flame-600',
    chip: 'bg-white/80 text-flame-600',
  },
  steel: {
    bg: 'linear-gradient(140deg, #FFF3F1 0%, #F8D2CC 100%)',
    icon: 'text-ember-500',
    chip: 'bg-white/80 text-ember-600',
  },
}

const swatches: Record<CoverTone, string[]> = {
  blue: ['#022A67', '#3FA3DC', '#CBD8E8'],
  ink: ['#022A67', '#3FA3DC', '#F36D34'],
  sky: ['#3FA3DC', '#7CC4E9', '#D8EEFB'],
  slate: ['#33475F', '#6B7E94', '#E3E9F2'],
  indigo: ['#F36D34', '#F89A6B', '#FDE1CF'],
  steel: ['#EA453D', '#F18B84', '#FBDCD9'],
}

export function ServiceCover({
  categoryId,
  tone = 'blue',
  label,
  meta,
  className,
  compact,
  ratio = 'aspect-[16/10]',
}: {
  categoryId: string
  tone?: CoverTone
  label?: string
  meta?: string
  className?: string
  compact?: boolean
  ratio?: string
}) {
  const t = tones[tone]
  return (
    <div
      className={cn('relative overflow-hidden rounded-[12px]', ratio, className)}
      style={{ background: t.bg }}
    >
      {/* 纹理：细网格，营造工程感而非装饰感 */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.7) 1px, transparent 1px)',
          backgroundSize: compact ? '18px 18px' : '26px 26px',
        }}
      />
      <CategoryIcon
        categoryId={categoryId}
        size={compact ? 64 : 190}
        className={cn(
          'absolute -bottom-6 -right-4',
          tone === 'ink' ? 'opacity-[0.14]' : compact ? 'opacity-[0.26]' : 'opacity-[0.24]',
          t.icon,
        )}
      />

      {label && (
        <span
          className={cn(
            'absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-wide backdrop-blur',
            t.chip,
          )}
        >
          {label}
        </span>
      )}

      {/* 大尺寸封面补一组色板，暗示这是一套视觉资产 */}
      {!compact && (
        <div className="absolute right-4 top-4 flex gap-1.5">
          {swatches[tone].map((c) => (
            <span
              key={c}
              className="h-5 w-5 rounded-full ring-2 ring-white/70"
              style={{ background: c }}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
        <span className={cn('text-[11px] font-semibold tracking-[0.12em] uppercase opacity-80', t.icon)}>
          {categories.find((c) => c.id === categoryId)?.en}
        </span>
        {meta && (
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-[10.5px] font-semibold backdrop-blur',
              t.chip,
            )}
          >
            {meta}
          </span>
        )}
      </div>
    </div>
  )
}

/* ── 活动封面：纯品牌色生成的构图，列表卡与详情页大图共用同一套 ── */
const eventTones: Record<
  EventCoverTone,
  { bg: string; line: string; blob: string; ring: string; band: string; ink: string }
> = {
  ink: {
    bg: 'linear-gradient(145deg, #022A67 0%, #0B3573 52%, #17477F 100%)',
    line: 'rgba(255,255,255,0.075)',
    blob: 'rgba(63,163,220,0.22)',
    ring: 'rgba(255,255,255,0.20)',
    band: 'rgba(255,255,255,0.055)',
    ink: '#ffffff',
  },
  blue: {
    bg: 'linear-gradient(145deg, #F7FAFD 0%, #DAE6F4 100%)',
    line: 'rgba(255,255,255,0.72)',
    blob: 'rgba(2,42,103,0.09)',
    ring: 'rgba(2,42,103,0.16)',
    band: 'rgba(2,42,103,0.045)',
    ink: '#022A67',
  },
  sky: {
    bg: 'linear-gradient(145deg, #F3FBFF 0%, #C2E4F8 100%)',
    line: 'rgba(255,255,255,0.68)',
    blob: 'rgba(63,163,220,0.18)',
    ring: 'rgba(31,116,168,0.20)',
    band: 'rgba(31,116,168,0.055)',
    ink: '#1f74a8',
  },
  flame: {
    bg: 'linear-gradient(145deg, #FFF8F2 0%, #F9D2B9 100%)',
    line: 'rgba(255,255,255,0.64)',
    blob: 'rgba(243,109,52,0.16)',
    ring: 'rgba(184,71,26,0.18)',
    band: 'rgba(184,71,26,0.05)',
    ink: '#b8471a',
  },
  ember: {
    bg: 'linear-gradient(145deg, #FFF5F3 0%, #F6CBC6 100%)',
    line: 'rgba(255,255,255,0.62)',
    blob: 'rgba(234,69,61,0.14)',
    ring: 'rgba(173,42,35,0.18)',
    band: 'rgba(173,42,35,0.05)',
    ink: '#ad2a23',
  },
  slate: {
    bg: 'linear-gradient(145deg, #F6F9FC 0%, #D8E3EF 100%)',
    line: 'rgba(255,255,255,0.7)',
    blob: 'rgba(51,71,95,0.09)',
    ring: 'rgba(51,71,95,0.16)',
    band: 'rgba(51,71,95,0.045)',
    ink: '#33475f',
  },
}

export function EventCover({
  tone = 'blue',
  word,
  date,
  meta,
  size = 'card',
  src,
  alt,
  className,
}: {
  tone?: EventCoverTone
  word?: string
  /** 详情页大图上的日期块，如 12/20 */
  date?: string
  /** 日期块下方的英文副标 */
  meta?: string
  size?: 'thumb' | 'card' | 'hero'
  /** 真实头图：给了就用它铺满同一容器；加载失败自动退回品牌色构图 */
  src?: string
  alt?: string
  className?: string
}) {
  const t = eventTones[tone]
  const light = tone !== 'ink'
  const hero = size === 'hero'
  const [broken, setBroken] = useState(false)
  const usePhoto = Boolean(src) && !broken

  /* 用文案做一次轻量散列，让六张封面在「同一套语言」里换位而不是完全复制 */
  const v = (word ?? '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 3
  const blobStyle =
    v === 0
      ? { top: hero ? -110 : -64, right: hero ? -90 : -48, left: 'auto', bottom: 'auto' }
      : v === 1
        ? { top: hero ? -110 : -64, left: hero ? -90 : -48, right: 'auto', bottom: 'auto' }
        : { bottom: hero ? -130 : -70, right: hero ? -80 : -44, left: 'auto', top: 'auto' }
  const ringStyle =
    v === 1
      ? { bottom: hero ? -70 : -30, right: hero ? -58 : -26, left: 'auto' }
      : { bottom: hero ? -70 : -30, left: hero ? -58 : -26, right: 'auto' }

  /* 有真实头图：容器尺寸不变，卡片按 16:9 裁切（海报比例接近，几乎不丢内容）；
     详情页 21:9 横幅比海报更扁，改「模糊铺底 + contain 完整呈现」，避免切掉时间和地点 */
  if (usePhoto) {
    return (
      <div className={cn('relative h-full w-full overflow-hidden bg-ink-900', className)}>
        {hero ? (
          <>
            <img
              src={src}
              alt=""
              aria-hidden
              onError={() => setBroken(true)}
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-80 blur-2xl"
            />
            <img
              src={src}
              alt={alt ?? ''}
              onError={() => setBroken(true)}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </>
        ) : (
          <img
            src={src}
            alt={alt ?? ''}
            loading="lazy"
            onError={() => setBroken(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {/* 压暗只为卡面/大图上的白色胶囊可读 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: hero
              ? 'linear-gradient(to top, rgba(1,16,38,0.55), rgba(1,16,38,0.10) 34%, transparent 58%)'
              : 'linear-gradient(to top, rgba(1,16,38,0.42), rgba(1,16,38,0.04) 46%, transparent)',
          }}
        />
      </div>
    )
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)} style={{ background: t.bg }}>
      {/* 细网格：与服务站封面同一套纹理语言 */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, ${t.line} 1px, transparent 1px), linear-gradient(to bottom, ${t.line} 1px, transparent 1px)`,
          backgroundSize: hero ? '46px 46px' : '26px 26px',
        }}
      />

      {/* 斜置圆角块 + 细圆环：同一套构件，按文案散列换位 */}
      <div
        className="absolute"
        style={{
          width: hero ? 520 : 200,
          height: hero ? 520 : 200,
          background: `radial-gradient(closest-side, ${t.blob}, transparent 76%)`,
          ...blobStyle,
        }}
      />
      <div
        className="absolute"
        style={{
          width: hero ? 420 : 170,
          height: hero ? 420 : 170,
          background: `radial-gradient(closest-side, ${t.blob}, transparent 74%)`,
          opacity: 0.7,
          ...(v === 0 ? { bottom: -40, left: -30 } : { top: -40, right: -30 }),
        }}
      />
      {!hero && (
        <div
          className="absolute rounded-full"
          style={{ width: 88, height: 88, border: `8px solid ${t.ring}`, ...ringStyle }}
        />
      )}

      {/* 详情页大图：日期块作为视觉锚点 */}
      {hero && date && (
        <div className="absolute left-6 top-6 sm:left-9 sm:top-8">
          <span
            className={cn(
              'block font-black leading-[0.86] tracking-[-0.05em] text-[56px] sm:text-[88px]',
              light ? 'text-brand-700' : 'text-white',
            )}
          >
            {date}
          </span>
          {meta && (
            <span
              className={cn(
                'mt-2 block text-[10.5px] font-bold uppercase tracking-[0.24em]',
                light ? 'text-brand-600/70' : 'text-white/65',
              )}
            >
              {meta}
            </span>
          )}
          <span
            className="mt-3 block h-px w-14"
            style={{ background: light ? 'rgba(2,42,103,0.25)' : 'rgba(255,255,255,0.35)' }}
          />
        </div>
      )}

      {/* 巨型英文：详情页占右半区，卡片上收小当肌理 */}
      {word && size !== 'thumb' && (
        <span
          aria-hidden
          className={cn(
            'absolute select-none whitespace-nowrap font-black uppercase leading-[0.82] tracking-[-0.04em]',
            hero
              ? 'hidden sm:block right-7 top-1/2 -translate-y-1/2 text-[118px]'
              : 'right-4 top-[46%] -translate-y-1/2 text-[38px] sm:text-[54px]',
            light ? 'opacity-[0.14]' : 'opacity-[0.15]',
            light ? undefined : 'text-white',
          )}
          style={light ? { color: t.ink } : undefined}
        >
          {word}
        </span>
      )}

      {/* 底部压暗：只为卡面上的白色小字服务 */}
      {size === 'card' && (
        <div
          className="absolute inset-0"
          style={{
            background: light
              ? 'linear-gradient(to top, rgba(1,16,38,0.28), rgba(1,16,38,0.02) 44%, transparent)'
              : 'linear-gradient(to top, rgba(1,16,38,0.42), transparent 56%)',
          }}
        />
      )}
    </div>
  )
}

export function Portrait({
  name,
  size = 64,
  className,
}: {
  name: string
  size?: number
  className?: string
}) {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const hues = ['#E9F1F9', '#EAF6FC', '#FEF1E9', '#FDEEEC', '#EDF2F8']
  const fg = ['#022A67', '#3FA3DC', '#F36D34', '#EA453D', '#16437F']
  const i = seed % hues.length
  return (
    <div
      className={cn('flex items-center justify-center rounded-full border border-white/60 font-extrabold', className)}
      style={{
        width: size,
        height: size,
        background: hues[i],
        color: fg[i],
        fontSize: size * 0.34,
      }}
    >
      {name.slice(0, /^[\u4e00-\u9fa5]/.test(name) ? 1 : 2)}
    </div>
  )
}
