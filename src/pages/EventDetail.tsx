import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CalendarDays,
  CalendarX2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Share2,
  Ticket,
  UserRound,
  Users,
} from 'lucide-react'
import { events } from '../lib/mock'
import { cn, fmtEventDay, fmtEventDeadline, fmtEventRange, fmtEventStart, num } from '../lib/utils'
import { Badge, Card, Progress } from '../components/ui/primitives'
import { Portrait, EventCover } from '../components/shared/visuals'
import { eventStatusMap } from '../components/shared/cards'

/* 稳定的伪二维码：仅为演示视觉，不承载真实链接 */
function QrPlaceholder({ seed, size = 96 }: { seed: string; size?: number }) {
  const cells = 21

  const matrix = useMemo(() => {
    // FNV-1a 播种 + LCG 展开，保证同一活动每次渲染图案一致
    let h = 2166136261
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    let x = (h >>> 0) || 1
    const next = () => {
      x = (Math.imul(x, 1103515245) + 12345) % 2147483648
      return x
    }
    const grid: boolean[][] = []
    for (let r = 0; r < cells; r++) {
      const row: boolean[] = []
      for (let c = 0; c < cells; c++) {
        const inFinder = (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7)
        if (inFinder) {
          const rr = r < 7 ? r : 6 - (cells - 1 - r)
          const cc = c < 7 ? c : 6 - (cells - 1 - c)
          const ring = rr === 0 || rr === 6 || cc === 0 || cc === 6
          const core = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4
          row.push(ring || core)
        } else {
          row.push(next() % 3 === 0)
        }
      }
      grid.push(row)
    }
    return grid
  }, [seed])

  return (
    <div
      className="shrink-0 overflow-hidden rounded-[6px] bg-white p-[5px] ring-1 ring-line"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox={`0 0 ${cells} ${cells}`} width={size - 10} height={size - 10} shapeRendering="crispEdges">
        {matrix.map((row, r) =>
          row.map((on, c) =>
            on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#022a67" /> : null,
          ),
        )}
      </svg>
    </div>
  )
}

export function EventDetail() {
  const { id } = useParams()
  const event = events.find((e) => e.id === id)
  const [joined, setJoined] = useState(false)

  const related = useMemo(() => {
    if (!event) return []
    return events.filter((e) => e.id !== event.id).slice(0, 3)
  }, [event])

  if (!event) {
    return (
      <div className="wrap py-24 text-center">
        <p className="text-[15px] font-bold text-ink-900">活动不存在或已下线</p>
        <Link to="/events" className="mt-4 inline-block text-[13px] font-semibold text-brand-600">
          返回活动列表
        </Link>
      </div>
    )
  }

  const st = eventStatusMap[event.status]
  const closed = event.status !== 'open'
  const filled = joined ? event.registered + 1 : event.registered
  const percent = Math.round((filled / event.capacity) * 100)
  const left = Math.max(0, event.capacity - filled)

  return (
    <div className="bg-canvas/30 pb-28 lg:pb-0">
      <div className="wrap py-8 sm:py-10">
        {/* 顶部大图：与列表卡封面同一套构图 */}
        <div className="relative aspect-[16/9] overflow-hidden rounded-[16px] border border-line bg-canvas sm:aspect-[21/9]">
          <EventCover
            tone={event.coverTone}
            word={event.typeEn}
            date={fmtEventDay(event.startAt)}
            meta={event.typeEn}
            size="hero"
            src={event.cover}
            alt={event.title}
          />
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-ink-800 backdrop-blur">
              {event.type}
            </span>
            <span className="rounded-full bg-[#011026]/55 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur">
              {event.price === 0 ? '免费' : `¥${num(event.price)}`}
            </span>
          </div>
          <span className="absolute bottom-4 right-4 rounded-full bg-[#011026]/55 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur">
            {filled}/{event.capacity} 已报名
          </span>
        </div>

        <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_352px] lg:items-start">
          {/* ── 主区 ── */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {event.price === 0 ? (
                <Badge tone="ok">免费</Badge>
              ) : (
                <Badge tone="brand">¥{num(event.price)}</Badge>
              )}
              <Badge tone={st.tone}>{st.label}</Badge>
            </div>

            <h1 className="mt-3 text-[26px] font-black leading-[1.28] tracking-[-0.03em] text-ink-900 sm:text-[31px]">
              {event.title}
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-[1.85] text-ink-500">{event.summary}</p>

            {/* 关键信息：与列表卡字段一一对应 */}
            <div className="mt-5 grid divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-white sm:grid-cols-2 sm:divide-y-0">
              <div className="flex items-start gap-3 p-4 sm:border-r sm:border-line">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-brand-50 text-brand-600">
                  <CalendarDays size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">活动时间</p>
                  <p className="mt-1 text-[13px] font-semibold text-ink-900">{fmtEventStart(event.startAt)}</p>
                  <p className="text-[12px] text-ink-400">{fmtEventRange(event.startAt, event.endAt)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-brand-50 text-brand-600">
                  <MapPin size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">活动地点</p>
                  <p className="mt-1 text-[13px] font-semibold text-ink-900">{event.city}</p>
                  <p className="line-clamp-2 text-[12px] text-ink-400">
                    {event.venue}
                    <span className="text-ink-300">（报名后可查看门牌与入场指引）</span>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 sm:border-r sm:border-t sm:border-line">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-brand-50 text-brand-600">
                  <UserRound size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">主办方</p>
                  <p className="mt-1 line-clamp-2 text-[13px] font-semibold text-ink-900">{event.organizer}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 sm:border-t sm:border-line">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-brand-50 text-brand-600">
                  <CalendarX2 size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">报名截止</p>
                  <p className="mt-1 text-[13px] font-semibold text-ink-900">{fmtEventDeadline(event.signupEndAt)}</p>
                  <p className="text-[12px] text-ink-400">
                    {closed ? '报名通道已关闭' : `剩余 ${left} 个名额`}
                  </p>
                </div>
              </div>
            </div>

            {/* 活动详情 */}
            <section className="mt-8">
              <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">活动详情</h2>
              <div className="mt-3.5 space-y-6">
                {event.sections.map((s) => (
                  <div key={s.heading}>
                    <h3 className="text-[14.5px] font-bold text-ink-900">{s.heading}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.9] text-ink-500">{s.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 现场你会得到什么 */}
            <section className="mt-8">
              <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">现场你会得到什么</h2>
              <ul className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                {event.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2.5 rounded-[12px] border border-line bg-white p-3.5 text-[13px] leading-relaxed text-ink-600"
                  >
                    <Check size={14} className="mt-[3px] shrink-0 text-ok" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>

            {/* 日程 */}
            {event.agenda.length > 0 && (
              <section className="mt-8">
                <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">活动日程</h2>
                <ol className="mt-3.5 overflow-hidden rounded-[14px] border border-line bg-white">
                  {event.agenda.map((a, i) => (
                    <li
                      key={`${a.time}-${a.title}`}
                      className={cn(
                        'flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-start sm:gap-5',
                        i > 0 && 'border-t border-line-soft',
                      )}
                    >
                      <span className="shrink-0 pt-[2px] font-mono text-[12px] font-semibold text-brand-600 sm:w-[112px]">
                        {a.time}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-ink-900">{a.title}</p>
                        {a.speaker && <p className="mt-0.5 text-[12px] text-ink-400">{a.speaker}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 嘉宾 */}
            {event.guests.length > 0 && (
              <section className="mt-8">
                <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">分享嘉宾</h2>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
                  {event.guests.map((g) => (
                    <Card key={g.name} className="p-4">
                      <div className="flex items-center gap-3">
                        <Portrait name={g.name} size={40} />
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold text-ink-900">{g.name}</p>
                          <p className="truncate text-[11.5px] text-ink-400">{g.role}</p>
                        </div>
                      </div>
                      <p className="mt-2.5 truncate text-[11.5px] text-ink-300">{g.org}</p>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* 报名须知 */}
            <section className="mt-8">
              <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">报名须知</h2>
              <ul className="mt-3.5 space-y-2 rounded-[14px] border border-line bg-white p-4">
                {event.notices.map((n) => (
                  <li key={n} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-500">
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-200" />
                    {n}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-300">
                本活动的组织与服务由主办方提供，OPFree 提供报名与签到工具支持。如遇活动变更或退款争议，
                可在工作台「消息」中发起工单，平台会介入协调。
              </p>
            </section>

            {/* FAQ */}
            {event.faqs.length > 0 && (
              <section className="mt-8">
                <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">常见问题</h2>
                <div className="mt-3.5 overflow-hidden rounded-[14px] border border-line bg-white">
                  {event.faqs.map((f, i) => (
                    <details key={f.q} className={cn('group', i > 0 && 'border-t border-line-soft')}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-[13.5px] font-semibold text-ink-900 marker:hidden">
                        {f.q}
                        <ChevronDown
                          size={16}
                          className="shrink-0 text-ink-300 transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <p className="px-4 pb-4 text-[13px] leading-relaxed text-ink-500">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ── 侧栏 ── */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            {/* 报名卡 */}
            <Card className="p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">票价</p>
                  <p className="mt-1 text-[26px] font-extrabold tracking-tight text-ink-900">
                    {event.price === 0 ? '免费' : `¥${num(event.price)}`}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-500">
                  <Ticket size={12} className="text-brand-600" />
                  {closed ? st.label : '电子票'}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[11.5px] text-ink-400">
                  <span>
                    已报名 <b className="text-ink-900">{filled}</b> / {event.capacity}
                  </span>
                  <span>{closed ? '名额已锁定' : `剩余 ${left}`}</span>
                </div>
                <Progress value={percent} className="mt-1.5" />
              </div>

              <button
                onClick={() => setJoined(true)}
                disabled={closed || joined}
                className={cn(
                  'mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[8px] text-[13.5px] font-semibold transition-colors',
                  closed
                    ? 'cursor-not-allowed border border-line bg-canvas text-ink-300'
                    : joined
                      ? 'border border-ok/30 bg-ok-soft text-ok'
                      : 'bg-brand-600 text-white hover:bg-brand-700',
                )}
              >
                {closed ? (
                  st.label
                ) : joined ? (
                  <>
                    <Check size={15} /> 已报名
                  </>
                ) : (
                  '立即报名'
                )}
              </button>

              {joined && (
                <p className="mt-2.5 rounded-[8px] bg-ok-soft px-3 py-2 text-[11.5px] leading-relaxed text-ok">
                  报名成功。电子票已发到工作台，活动前一天会通过短信与站内消息提醒。
                </p>
              )}

              {!closed && (
                <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-dashed border-line bg-canvas/60 p-3">
                  <QrPlaceholder seed={event.id} size={64} />
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-ink-900">微信扫码报名</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
                      用微信扫一扫，在手机上完成报名并加入活动群。
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3.5 text-[11.5px] text-ink-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={12} className="text-ink-300" />
                  报名截止 {fmtEventDeadline(event.signupEndAt)}
                </span>
                <button className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700">
                  <Share2 size={12} /> 分享
                </button>
              </div>
            </Card>

            {/* 主办方 */}
            <Card className="p-5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">主办方</p>
              <div className="mt-2.5 flex items-center gap-3">
                <Portrait name={event.host.name} size={42} />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-ink-900">{event.host.name}</p>
                  <p className="text-[11.5px] text-ink-400">
                    活动 {event.host.events} · 关注 {num(event.host.followers)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-400">{event.host.intro}</p>
              <button className="mt-3.5 inline-flex h-9 w-full items-center justify-center rounded-[8px] border border-line bg-white text-[12.5px] font-semibold text-ink-900 hover:border-brand-200 hover:text-brand-700">
                关注主办方
              </button>
            </Card>

            {/* 已报名的人 */}
            <Card className="p-5">
              <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">
                <Users size={12} /> 已报名
              </p>
              <p className="mt-2 text-[15px] font-extrabold text-ink-900">{filled} 人</p>
              <div className="mt-3 flex -space-x-2">
                {['林知远', '苏晚', '何嘉', 'Nadia Rahman', '沈其', '小涂'].map((n) => (
                  <span key={n} className="ring-2 ring-white">
                    <Portrait name={n} size={30} />
                  </span>
                ))}
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-canvas text-[10.5px] font-bold text-ink-400 ring-2 ring-white">
                  +{Math.max(0, filled - 6)}
                </span>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-400">
                设计师、全栈工程师与内容创作者为主，报名后可查看完整名单并提前私信。
              </p>
            </Card>
          </aside>
        </div>

        {/* 为你推荐 */}
        {related.length > 0 && (
          <section className="mt-12 border-t border-line pt-8">
            <div className="flex items-end justify-between">
              <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">为你推荐</h2>
              <Link to="/events" className="text-[12.5px] font-semibold text-brand-600 hover:text-brand-700">
                全部活动
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((e) => (
                <Link
                  key={e.id}
                  to={`/events/${e.id}`}
                  className="group flex gap-3 rounded-[14px] border border-line bg-white p-3 transition-all hover:border-brand-200 hover:shadow-[0_8px_24px_-18px_rgba(2,42,103,0.16)]"
                >
                  <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-[8px] bg-canvas">
                    <EventCover tone={e.coverTone} size="thumb" src={e.cover} alt={e.title} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[12.5px] font-bold leading-[1.4] text-ink-900 group-hover:text-brand-700">
                      {e.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                      <CalendarDays size={11} className="text-ink-300" />
                      {fmtEventDay(e.startAt)} · {e.city.split(' ')[0]}
                    </p>
                  </div>
                  <ChevronRight size={14} className="mt-0.5 shrink-0 text-ink-200 group-hover:text-brand-600" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* 移动端吸底操作条：侧栏在窄屏会落到内容之后，报名入口必须随时可达 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[16px] font-extrabold leading-tight text-ink-900">
              {event.price === 0 ? '免费' : `¥${num(event.price)}`}
            </p>
            <p className="truncate text-[11px] text-ink-400">
              {closed ? st.label : `${left} 个名额 · 报名截止 ${fmtEventDeadline(event.signupEndAt).slice(5, 10)}`}
            </p>
          </div>
          <button
            onClick={() => setJoined(true)}
            disabled={closed || joined}
            className={cn(
              'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[8px] px-6 text-[13.5px] font-semibold',
              closed
                ? 'cursor-not-allowed border border-line bg-canvas text-ink-300'
                : joined
                  ? 'border border-ok/30 bg-ok-soft text-ok'
                  : 'bg-brand-600 text-white',
            )}
          >
            {closed ? st.label : joined ? '已报名' : '立即报名'}
          </button>
        </div>
      </div>
    </div>
  )
}
