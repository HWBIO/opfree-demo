import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { HomeBanner } from '../../lib/banners'
import { videoEmbedUrl, type VideoSource } from './VideoEmbed'

/** 主题 → 底色 + 装饰色，全部取自站内色板 */
const THEMES: Record<HomeBanner['theme'], { bg: string; glow: string; ring: string }> = {
  brand: {
    bg: 'bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500',
    glow: 'bg-sky-400/25',
    ring: 'border-white/12',
  },
  ink: {
    bg: 'bg-gradient-to-br from-ink-800 via-ink-900 to-ink-700',
    glow: 'bg-flame-400/20',
    ring: 'border-white/10',
  },
  sky: {
    bg: 'bg-gradient-to-br from-brand-500 via-sky-600 to-sky-500',
    glow: 'bg-brand-600/25',
    ring: 'border-white/15',
  },
}

/** 斜网格 + 光晕，纯 CSS 装饰，文字版与视频封面共用 */
function SlideDecor({ theme }: { theme: HomeBanner['theme'] }) {
  const t = THEMES[theme]
  return (
    <>
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.9) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.9) 1px, transparent 1px)',
          backgroundSize: '34px 34px',
          maskImage: 'radial-gradient(120% 90% at 80% 0%, #000 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(120% 90% at 80% 0%, #000 20%, transparent 75%)',
        }}
      />
      <div className={cn('absolute -right-16 -top-20 h-56 w-56 rounded-full blur-3xl', t.glow)} />
      <div className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
      <div
        className={cn(
          'absolute right-6 top-1/2 hidden h-24 w-24 -translate-y-1/2 rotate-12 rounded-[26px] border lg:block',
          t.ring,
        )}
      />
    </>
  )
}

/** 播放地址：B 站嵌入地址默认不带 autoplay，点按后才补上 */
function playableSrc(v: VideoSource) {
  const src = videoEmbedUrl(v)
  if (src.includes('autoplay=1')) return src
  return `${src}${src.includes('?') ? '&' : '?'}autoplay=1&high_quality=1&danmaku=0`
}

/**
 * 视频卡：先画封面（品牌渐变 + 播放键），点按才挂 iframe。
 * 首屏不加载第三方播放器，弱网也不会白屏；播放期间轮播暂停。
 */
function VideoSlide({
  banner,
  active,
  onPlayChange,
}: {
  banner: HomeBanner
  active: boolean
  onPlayChange: (playing: boolean) => void
}) {
  const [playing, setPlaying] = useState(false)
  const current = banner.video?.[0]

  // 切走后停止播放，避免声音留在后台；同时把轮播的暂停状态放开
  useEffect(() => {
    if (!active && playing) {
      setPlaying(false)
      onPlayChange(false)
    }
  }, [active, playing, onPlayChange])

  if (!current) return null

  const start = () => {
    setPlaying(true)
    onPlayChange(true)
  }

  return (
    <div className={cn('relative h-full w-full shrink-0 overflow-hidden', THEMES[banner.theme].bg)}>
      {playing ? (
        <>
          <iframe
            key={`${current.provider}-${current.id}`}
            src={playableSrc(current)}
            title={`${banner.title} · 品牌片`}
            // B 站播放器按 16:9 排版，直接拉伸会留出大片黑边 → 用 16:9 居中，四周交给品牌底色
            className="absolute inset-0 m-auto aspect-video max-h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
          {/* 压暗底部，保证圆点在播放器上也看得见 */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink-900/55 to-transparent" />
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              onPlayChange(false)
            }}
            className="absolute right-3 top-3 z-20 hidden h-7 items-center rounded-full border border-white/35 bg-ink-900/55 px-2.5 text-[11px] font-semibold text-white/85 backdrop-blur transition-colors hover:bg-ink-900/75 md:flex"
          >
            收起播放器
          </button>
        </>
      ) : (
        <>
          <SlideDecor theme={banner.theme} />
          <button
            type="button"
            onClick={start}
            tabIndex={active ? 0 : -1}
            aria-label={`播放品牌片：${banner.title}`}
            className="group/play absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
          >
            <span className="absolute left-4 top-4 inline-flex items-center rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.06em] text-white/85 backdrop-blur md:left-5 md:top-5">
              {banner.tag}
            </span>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink-900 shadow-[0_12px_30px_-10px_rgba(2,42,103,0.8)] transition-transform duration-200 group-hover/play:scale-105">
              <Play size={22} className="translate-x-[2px] fill-ink-900" />
            </span>
            <span className="mt-4 text-center text-[20px] font-black leading-[1.3] tracking-[-0.02em] text-white md:text-[23px]">
              {banner.title}
            </span>
            <span className="mt-1.5 text-center text-[11.5px] leading-[1.6] text-white/65">
              {banner.desc}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/12 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.08em] text-white/80 uppercase backdrop-blur">
              点按播放 · 视频托管于 Bilibili
            </span>
          </button>
          {/* 「去关于我们」：落在左下角，避开右上箭头与底部圆点 */}
          <Link
            to={banner.href}
            tabIndex={active ? 0 : -1}
            className="absolute bottom-3 left-3 z-20 hidden items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2.5 py-1 text-[10.5px] font-semibold text-white/85 backdrop-blur transition-colors hover:bg-white/22 @min-[440px]:inline-flex"
          >
            {banner.cta}
            <ArrowRight size={11} />
          </Link>
        </>
      )}
    </div>
  )
}

/** 单张 banner：有图整图铺满并整块可点；图加载失败自动回落到文字版 */
function BannerSlide({ banner, active }: { banner: HomeBanner; active: boolean }) {
  const [failed, setFailed] = useState(false)
  const t = THEMES[banner.theme]
  const showImage = !!banner.image && !failed
  const external = banner.external ? { target: '_blank' as const, rel: 'noopener noreferrer' } : {}

  return (
    <div
      className={cn('relative h-full w-full shrink-0 overflow-hidden', t.bg)}
      aria-hidden={!active}
      aria-roledescription="幻灯片"
    >
      {showImage ? (
        banner.layout === 'band' ? (
          <>
            {/* 宽幅投放图（比例远大于 banner 位）+ 文案带：
                图贴顶按原始比例铺满宽度，下半用站内深蓝承接，把留白变成版面，
                既不裁掉图里的标题，也不出现「图片没铺满」的空档。
                高度是内容撑出来的（图 + 文案带），因此窄屏/平板不会把图压扁。 */}
            <div className="relative flex h-full w-full flex-col bg-ink-900">
              <div className="relative shrink-0">
                <img
                  src={banner.image}
                  alt={banner.title}
                  onError={() => setFailed(true)}
                  className="block w-full"
                />
                {/* 图底淡出到深蓝：不留一道硬边 */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-900 to-transparent" />
              </div>

              <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-start justify-end gap-2 p-4 pb-9 text-white md:p-5 md:pb-11">
                <span className="hidden items-center rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.06em] text-white/85 backdrop-blur @min-[380px]:inline-flex">
                  {banner.tag}
                </span>
                <p className="line-clamp-2 text-[15.5px] font-black leading-[1.3] tracking-[-0.02em] text-white @min-[380px]:text-[19px] md:text-[23px]">
                  {banner.title}
                </p>
                <p className="hidden max-w-[24rem] text-[12px] leading-[1.7] text-white/65 @min-[420px]:block">
                  {banner.desc}
                </p>
                <a
                  href={banner.href}
                  {...external}
                  tabIndex={active ? 0 : -1}
                  className="pointer-events-auto mt-1 inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-white px-3 text-[11.5px] font-extrabold text-ink-900 transition-transform hover:-translate-y-0.5 md:h-9 md:px-3.5 md:text-[12.5px]"
                >
                  {banner.cta}
                  <ArrowRight size={13} />
                </a>
              </div>

              {/* 除 CTA 外整块可点 */}
              <a href={banner.href} {...external} tabIndex={-1} aria-hidden className="absolute inset-0" />
            </div>
          </>
        ) : (
          <>
          {/* 整图完整显示时，留白用同一张图放大虚化补满，比纯色条自然 */}
          {banner.fit === 'contain' && (
            <>
              <img
                src={banner.image}
                alt=""
                aria-hidden
                className="absolute inset-0 h-full w-full scale-[1.5] object-cover blur-[70px] saturate-[1.2] brightness-[0.82]"
              />
              {/* 只在上下留白处压暗，让虚化底退成「背景」而不是「图没铺满」 */}
              <div className="absolute inset-0 bg-gradient-to-b from-ink-900/45 via-ink-900/5 to-ink-900/50" />
            </>
          )}
          {banner.fit === 'contain' ? (
            <img
              src={banner.image}
              alt={banner.title}
              onError={() => setFailed(true)}
              // 让图片盒子收缩到内容大小（而不是撑满容器），羽化遮罩才能贴着图片边缘算
              className="absolute inset-0 m-auto max-h-full max-w-full"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%), linear-gradient(to right, transparent 0, #000 12px, #000 calc(100% - 12px), transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%), linear-gradient(to right, transparent 0, #000 12px, #000 calc(100% - 12px), transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
            />
          ) : (
            <img
              src={banner.image}
              alt={banner.title}
              onError={() => setFailed(true)}
              className="relative h-full w-full object-cover"
            />
          )}
          {/* 整张图可点：广告图本身承载文案，不再叠加文字 */}
          <a
            href={banner.href}
            {...external}
            tabIndex={active ? 0 : -1}
            aria-label={banner.title}
            className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
          />
          {/* 底部一条浅色压暗，保证圆点在任何图上都看得见 */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-900/45 to-transparent" />
          </>
        )
      ) : (
        <>
          <SlideDecor theme={banner.theme} />

          <div className="relative flex h-full flex-col justify-between gap-5 p-5 pb-11 text-white md:p-7 md:pb-12 @min-[560px]:flex-row @min-[560px]:items-end @min-[560px]:gap-8">
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.06em] text-white/90 backdrop-blur">
                {banner.tag}
              </span>
              <p className="mt-3 text-[21px] font-black leading-[1.25] tracking-[-0.025em] text-white md:mt-3.5 md:text-[27px] md:leading-[1.24]">
                {banner.title}
              </p>
              <p className="mt-2 max-w-[26rem] text-[12px] leading-[1.7] text-white/80 md:mt-2.5 md:text-[13px] md:leading-[1.75]">
                {banner.desc}
              </p>
              {banner.external ? (
                <a
                  href={banner.href}
                  {...external}
                  tabIndex={active ? 0 : -1}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-white px-3.5 text-[12.5px] font-extrabold text-ink-900 transition-transform hover:-translate-y-0.5 md:mt-5 md:h-10 md:px-4 md:text-[13px]"
                >
                  {banner.cta}
                  <ArrowRight size={14} />
                </a>
              ) : (
                <Link
                  to={banner.href}
                  tabIndex={active ? 0 : -1}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-white px-3.5 text-[12.5px] font-extrabold text-ink-900 transition-transform hover:-translate-y-0.5 md:mt-5 md:h-10 md:px-4 md:text-[13px]"
                >
                  {banner.cta}
                  <ArrowRight size={14} />
                </Link>
              )}
            </div>

            {banner.stats && banner.stats.length > 0 && (
              <div className="flex items-end gap-5 border-t border-white/15 pt-3 md:gap-7 @min-[560px]:shrink-0 @min-[560px]:flex-col @min-[560px]:items-start @min-[560px]:gap-4 @min-[560px]:border-l @min-[560px]:border-t-0 @min-[560px]:pb-1 @min-[560px]:pl-6 @min-[560px]:pt-0">
                {banner.stats.map((st) => (
                  <div key={st.label} className="min-w-0">
                    <p className="truncate text-[15px] font-black tabular-nums text-white md:text-[17px]">
                      {st.value}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-white/60">{st.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

/**
 * 首页首屏 Banner 轮播。
 * 交互对齐 BOSS 直聘首页：多张横向切换、底部居中圆点、悬停出左右箭头、自动播放、支持触屏滑动。
 * 视频卡播放期间暂停自动切换，避免看到一半被切走。
 */
export function BannerCarousel({
  banners,
  className,
  interval = 5200,
}: {
  banners: HomeBanner[]
  className?: string
  interval?: number
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const startX = useRef<number | null>(null)
  const count = banners.length
  const go = (next: number) => setIndex(((next % count) + count) % count)

  useEffect(() => {
    if (paused || videoPlaying || count < 2) return
    const timer = setInterval(() => setIndex((v) => (v + 1) % count), interval)
    return () => clearInterval(timer)
  }, [paused, videoPlaying, count, interval])

  if (!count) return null

  return (
    <div
      className={cn(
        'group @container relative isolate overflow-hidden rounded-[18px] border border-brand-100',
        'shadow-[0_24px_70px_-40px_rgba(2,42,103,0.35)]',
        'min-h-[240px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400',
        className,
      )}
      role="region"
      aria-roledescription="轮播"
      aria-label="平台推荐位"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1)
        if (e.key === 'ArrowLeft') go(index - 1)
      }}
      onTouchStart={(e) => {
        startX.current = e.touches[0]?.clientX ?? null
        setPaused(true)
      }}
      onTouchEnd={(e) => {
        const x0 = startX.current
        startX.current = null
        setPaused(false)
        if (x0 == null) return
        const dx = (e.changedTouches[0]?.clientX ?? x0) - x0
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
      }}
    >
      {/* 轨道 */}
      <div
        className="flex h-full transition-transform duration-[600ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {banners.map((b, i) =>
          b.video && b.video.length > 0 ? (
            <VideoSlide
              key={b.id}
              banner={b}
              active={i === index}
              onPlayChange={setVideoPlaying}
            />
          ) : (
            <BannerSlide key={b.id} banner={b} active={i === index} />
          ),
        )}
      </div>

      {/* 左右箭头：右上角，避免压住文案与 CTA；窄容器下交给圆点与滑动 */}
      {count > 1 && (
        <div className="absolute right-3 top-3 z-20 hidden items-center gap-1.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 md:flex">
          <button
            type="button"
            aria-label="上一张"
            onClick={() => go(index - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-white/85 text-ink-900 shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="下一张"
            onClick={() => go(index + 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-white/85 text-ink-900 shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* 底部居中圆点：当前项拉长成胶囊 */}
      {count > 1 && (
        <div className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`第 ${i + 1} 张：${b.tag}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={cn(
                'h-1.5 rounded-full backdrop-blur transition-all duration-300',
                i === index
                  ? 'w-5 bg-white shadow-[0_1px_4px_rgba(2,42,103,0.45)]'
                  : 'w-1.5 bg-white/50 shadow-[0_1px_3px_rgba(2,42,103,0.35)] hover:bg-white/75',
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
