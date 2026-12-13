import { useState } from 'react'
import { Play } from 'lucide-react'
import { cn } from '../../lib/utils'

export type VideoProvider = 'youtube' | 'bilibili'

export interface VideoSource {
  provider: VideoProvider
  /** YouTube: 视频 ID（watch?v= 后面那串）；Bilibili: BV 号，如 BV1xx411c7mD */
  id: string
  /** 站点内展示用的短标签，如「品牌片 · 02:14」 */
  label?: string
  /** 完整的播放地址：给了就原样使用（B 站嵌入代码里常带 aid / cid / p 等参数） */
  src?: string
}

const NAMES: Record<VideoProvider, string> = {
  youtube: 'YouTube',
  bilibili: 'Bilibili',
}

/** 导出给其他位置复用（如首页 banner 的视频卡），避免两处拼地址拼出两种口径 */
export function videoEmbedUrl(v: VideoSource) {
  // 有完整地址就直接用，避免丢掉 aid / cid / p 这类只有 B 站认的参数
  if (v.src) return v.src
  if (v.provider === 'youtube') {
    // nocookie 域：不写第三方 cookie；rel=0 不推荐频道外的视频
    return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
  }
  return `https://player.bilibili.com/player.html?bvid=${v.id}&page=1&as_wide=1&high_quality=1&danmaku=0&autoplay=1`
}

/**
 * 视频位：默认只画一张封面（facade），用户点播放才挂 iframe。
 * 这样首屏不加载第三方脚本、移动端不吃流量；国内网络下 YouTube 不可达时也不会白屏。
 */
export function VideoEmbed({
  videos,
  caption,
  className,
  autoLoad = false,
}: {
  videos: VideoSource[]
  caption?: string
  className?: string
  /** true：直接挂播放器（iframe 一进来就加载）；false：先画封面，点按才加载 */
  autoLoad?: boolean
}) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(autoLoad)
  const current = videos[active]
  if (!current) return null

  const switchTo = (i: number) => {
    setActive(i)
    setPlaying(false)
  }

  return (
    <div className={cn('overflow-hidden rounded-[16px] border border-line bg-white', className)}>
      <div className="relative aspect-video w-full bg-ink-900">
        {playing ? (
          <iframe
            key={`${current.provider}-${current.id}`}
            src={videoEmbedUrl(current)}
            title={`${NAMES[current.provider]} 视频播放器`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`播放 ${current.label ?? '介绍视频'}（${NAMES[current.provider]}）`}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
          >
            {/* 封面：品牌色微光，不依赖外链图片，弱网也不会裂 */}
            <span
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(70% 90% at 78% 12%, rgba(63,163,220,0.35) 0%, rgba(63,163,220,0) 60%), radial-gradient(60% 80% at 8% 92%, rgba(243,109,52,0.22) 0%, rgba(243,109,52,0) 62%), linear-gradient(140deg, #022a67 0%, #0b356f 100%)',
              }}
            />
            <span
              className="absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
                backgroundSize: '26px 26px',
              }}
            />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-700 shadow-[0_10px_30px_-10px_rgba(2,42,103,0.7)] transition-transform duration-200 group-hover:scale-105">
              <Play size={22} className="translate-x-[1px] fill-brand-700" />
            </span>
            <span className="relative text-[12px] font-semibold tracking-[0.1em] text-white/70 uppercase">
              {current.label ?? 'Watch the film'}
            </span>
            <span className="relative rounded-full bg-white/12 px-2.5 py-1 text-[10.5px] font-medium text-white/70 backdrop-blur">
              点按播放 · 视频托管于 {NAMES[current.provider]}
            </span>
          </button>
        )}
      </div>

      {/* 多源切换 + 说明：国内优先 B 站，海外可切 YouTube */}
      {(videos.length > 1 || caption) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5">
          <p className="text-[11.5px] text-ink-400">{caption}</p>
          {videos.length > 1 && (
            <div className="flex items-center gap-1 rounded-full border border-line bg-canvas/70 p-0.5">
              {videos.map((v, i) => (
                <button
                  key={`${v.provider}-${v.id}`}
                  type="button"
                  onClick={() => switchTo(i)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                    i === active ? 'bg-white text-ink-900 shadow-[0_1px_2px_rgba(2,42,103,0.10)]' : 'text-ink-400 hover:text-ink-900',
                  )}
                >
                  {NAMES[v.provider]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
