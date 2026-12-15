import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import type { NewsGalleryItem, NewsMedia } from '../../lib/news'
import { cn } from '../../lib/utils'

/**
 * 资讯详情「摘要」里的多媒体容器 —— 用来和普通资讯的纯文字摘要区分开。
 * - images：横向滑轨橱窗（首图大、下一张露边，可滑动 / 箭头切换 / 点开大图灯箱）
 * - video ：原生视频播放容器（有片源时直接填 src + poster）
 * 目前只有置顶的项目访谈带 images；video 分支先备好，后续给链接即插即用。
 */
export function MediaShowcase({ media, className }: { media: NewsMedia; className?: string }) {
  if (media.type === 'video') {
    return (
      <div className={cn('mt-3.5', className)}>
        <div className="overflow-hidden rounded-[12px] bg-black">
          <video
            controls
            playsInline
            preload="metadata"
            poster={media.poster}
            src={media.src}
            className="aspect-video w-full"
          />
        </div>
        {media.caption && <p className="mt-2 text-[11.5px] text-ink-400">{media.caption}</p>}
      </div>
    )
  }
  return <GalleryShowcase items={media.items} label={media.label} className={className} />
}

function GalleryShowcase({
  items,
  label,
  className,
}: {
  items: NewsGalleryItem[]
  label?: string
  className?: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)
  const count = items.length

  const onScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const kids = Array.from(track.children) as HTMLElement[]
    const left = track.scrollLeft
    // 滑到最右端时最后一张无法左对齐，直接认定在最后一张
    if (left >= track.scrollWidth - track.clientWidth - 2) {
      setIndex(kids.length - 1)
      return
    }
    let best = 0
    let bestDist = Number.POSITIVE_INFINITY
    kids.forEach((k, i) => {
      const d = Math.abs(k.offsetLeft - left)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    setIndex(best)
  }, [])

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(count - 1, i))
    const child = track.children[target] as HTMLElement | undefined
    if (child) track.scrollTo({ left: child.offsetLeft, behavior: 'smooth' })
    setIndex(target)
  }

  const zoomOpen = zoom !== null
  useEffect(() => {
    if (!zoomOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null)
      if (e.key === 'ArrowRight') setZoom((z) => (z === null ? z : (z + 1) % count))
      if (e.key === 'ArrowLeft') setZoom((z) => (z === null ? z : (z - 1 + count) % count))
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [zoomOpen, count])

  if (count === 0) return null

  return (
    <div className={cn('mt-4', className)}>
      {/* 头部：橱窗标签 + 计数 + 箭头 */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-2.5 py-[3px] text-[11px] font-bold text-brand-700">
          <Images size={12} />
          {label ?? `多图 · ${count} 张`}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-bold tabular-nums text-ink-400">
            {Math.min(index + 1, count)} / {count}
          </span>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index <= 0}
            aria-label="上一张"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white text-ink-600 transition-colors hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index >= count - 1}
            aria-label="下一张"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white text-ink-600 transition-colors hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* 滑轨橱窗：宽度不够时自动露边提示可滑，支持触摸滑动与鼠标横向滚动 */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar relative mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-1"
      >
        {items.map((it, i) => (
          <figure
            key={it.src}
            className="relative aspect-[16/10] w-[82%] shrink-0 snap-start overflow-hidden rounded-[12px] bg-ink-900 sm:w-[56%] lg:w-[47%]"
          >
            <button
              type="button"
              onClick={() => setZoom(i)}
              aria-label={`查看大图：${it.caption ?? `${i + 1} / ${count}`}`}
              className="group/img block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
            >
              <img
                src={it.src}
                alt={it.caption ?? ''}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover/img:scale-[1.03]"
              />
            </button>
            {it.caption && (
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t from-ink-900/90 via-ink-900/45 to-transparent px-3 pb-2 pt-9 text-[11px] font-medium leading-snug text-white">
                {it.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {/* 灯箱：点图放大，支持左右键 / Esc / 点遮罩关闭 */}
      {zoom !== null && items[zoom] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="图片预览"
          className="fixed inset-0 z-[1300] flex flex-col bg-[#020a18]/95 backdrop-blur-sm"
        >
          <div className="flex shrink-0 items-center justify-between px-4 py-3 text-white/80 sm:px-6">
            <span className="font-mono text-[12px] font-bold tabular-nums">
              {zoom + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => setZoom(null)}
              aria-label="关闭预览"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setZoom(null)
            }}
          >
            <img
              key={items[zoom].src}
              src={items[zoom].src}
              alt={items[zoom].caption ?? ''}
              className="max-h-full max-w-full select-none rounded-[8px] object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => (z === null ? z : (z - 1 + count) % count))}
              aria-label="上一张"
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:left-5 sm:h-11 sm:w-11"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => (z === null ? z : (z + 1) % count))}
              aria-label="下一张"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:right-5 sm:h-11 sm:w-11"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {items[zoom].caption && (
            <p className="mx-auto max-w-3xl shrink-0 px-6 pb-5 pt-3 text-center text-[12.5px] leading-relaxed text-white/75">
              {items[zoom].caption}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
