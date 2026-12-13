import { Link } from 'react-router-dom'
import {
  CalendarDays,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  UserRound,
} from 'lucide-react'
import type { EventItem, Seller, Service, Task } from '../../lib/types'
import { SYMBOLS, fmtEventDeadline, fmtEventStart, money, moneyBody, num, timeAgo, workHref, workTypeLabel, cn } from '../../lib/utils'
import { splitSalary } from '../../lib/jobs'
import { useStore } from '../../lib/store'
import { Badge, Card, Tag } from '../ui/primitives'
import { CategoryIcon, EventCover, Portrait, ServiceCover, categoryName } from './visuals'

/** 活动状态 → 卡面徽标文案与色调（与详情页共用同一套映射） */
export const eventStatusMap = {
  open: { label: '报名中', tone: 'ok' as const },
  full: { label: '名额已满', tone: 'warn' as const },
  ended: { label: '活动已结束', tone: 'neutral' as const },
}

export function EventCard({ event }: { event: EventItem }) {
  const st = eventStatusMap[event.status]
  return (
    <Card hover as="article" className="group relative flex h-full flex-col overflow-hidden">
      <Link
        to={`/events/${event.id}`}
        aria-label={`查看 ${event.title}`}
        className="absolute inset-0 z-10 rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      />

      {/* 封面：与详情页顶部大图共用同一套构图，有真实头图则铺满同一容器 */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-canvas">
        <EventCover
          tone={event.coverTone}
          word={event.typeEn}
          size="card"
          src={event.cover}
          alt={event.title}
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-ink-800 backdrop-blur">
          {event.type}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-[#011026]/55 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur">
          {event.registered}/{event.capacity} 已报名
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {event.price === 0 ? (
            <Badge tone="ok">免费</Badge>
          ) : (
            <Badge tone="brand">¥{num(event.price)}</Badge>
          )}
          <Badge tone={st.tone}>{st.label}</Badge>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-[1.45] text-ink-900 transition-colors group-hover:text-brand-700">
          {event.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-ink-400">{event.summary}</p>

        <div className="mt-3.5 space-y-1.5 text-[12px] text-ink-400">
          <p className="flex items-center gap-1.5">
            <Clock size={12} className="shrink-0 text-ink-300" />
            报名截止 {fmtEventDeadline(event.signupEndAt)}
          </p>
          <p className="flex items-center gap-1.5">
            <UserRound size={12} className="shrink-0 text-ink-300" />
            <span className="truncate">{event.organizer}</span>
          </p>
          <p className="flex items-start gap-1.5">
            <MapPin size={12} className="mt-[3px] shrink-0 text-ink-300" />
            <span className="line-clamp-1">
              {event.city} {event.venue}
            </span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line-soft pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-400">
            <CalendarDays size={12} className="text-ink-300" />
            活动开始 {fmtEventStart(event.startAt)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-brand-600">
            查看详情
            <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </Card>
  )
}

export function ServiceCard({ service, seller }: { service: Service; seller?: Seller }) {
  const { currency } = useStore()
  return (
    <Card hover as="article" className="group flex h-full flex-col overflow-hidden">
      <Link to={`/services/${service.id}`} className="block p-3">
        <ServiceCover
          categoryId={service.categoryId}
          tone={service.coverTone}
          label={categoryName(service.categoryId)}
          compact
        />
      </Link>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1">
        <div className="mb-2 flex items-center gap-2">
          {seller && (
            <span className="inline-flex items-center gap-1.5">
              <Portrait name={seller.name} size={22} />
              <span className="text-[12px] font-semibold text-ink-600">{seller.name}</span>
              <span className="text-[11px] font-medium text-ink-300">· {seller.level}</span>
            </span>
          )}
          {service.featured && (
            <Badge tone="brand" className="ml-auto">
              精选
            </Badge>
          )}
        </div>
        <Link to={`/services/${service.id}`}>
          <h3 className="line-clamp-2 text-[14.5px] font-bold leading-[1.45] text-ink-900 transition-colors group-hover:text-brand-700">
            {service.title}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-1.5 text-[12px] text-ink-400">
          <Star size={12} className="fill-[#F36D34] text-[#F36D34]" />
          <span className="font-bold text-ink-900">{service.rating.toFixed(1)}</span>
          <span>({num(service.reviews)})</span>
          <span className="text-ink-200">·</span>
          <span>{num(service.orders)} 单成交</span>
        </div>
        <div className="mt-auto flex items-end justify-between border-t border-line-soft pt-3.5">
          <span className="flex items-center gap-1 text-[11.5px] text-ink-300">
            <Clock size={12} /> {service.deliveryDays} 天交付
          </span>
          <span className="text-right">
            <span className="block text-[10.5px] font-medium uppercase tracking-wider text-ink-300">
              起价
            </span>
            <span className="text-[17px] font-extrabold tracking-tight text-ink-900">
              {money(service.price, currency)}
            </span>
          </span>
        </div>
      </div>
    </Card>
  )
}

export function TaskCard({ task }: { task: Task }) {
  const { currency } = useStore()
  return (
    <Card hover as="article" className="group flex h-full flex-col p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-ink-900 px-2 py-1 text-[10.5px] font-bold tracking-wide text-white">
          {task.kind === 'job' ? '职位' : '任务单'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-400">
          <CategoryIcon categoryId={task.categoryId} size={12} />
          {categoryName(task.categoryId)}
        </span>
        {task.urgent && <Badge tone="warn">急单</Badge>}
        <span className="ml-auto text-[11px] text-ink-300">{timeAgo(task.postedAt)}</span>
      </div>

      <Link to={workHref(task)}>
        <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.45] text-ink-900 transition-colors group-hover:text-brand-700">
          {task.title}
        </h3>
      </Link>
      <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-ink-400">
        {task.summary}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {task.skills.slice(0, 3).map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>

      <div className="mt-auto flex items-end justify-between border-t border-line-soft pt-3.5">
        <div>
          <span className="block text-[10.5px] font-medium uppercase tracking-wider text-ink-300">
            {task.kind === 'job'
              ? workTypeLabel(task)
              : `预算 ${task.budgetType === 'hourly' ? '/ 小时' : '固定'}`}
          </span>
          <span className="text-[16px] font-extrabold tracking-tight text-ink-900">
            {task.kind === 'job' && task.salaryText ? (
              task.salaryText
            ) : (
              <>
                {money(task.budgetMin, currency)}
                <span className="text-ink-300"> – </span>
                {money(task.budgetMax, currency)}
              </>
            )}
          </span>
        </div>
        <div className="text-right text-[11.5px] text-ink-400">
          {task.kind === 'job' ? (
            <>
              <span className="font-bold text-ink-900">{task.city}</span>
              <span className="mt-0.5 block text-ink-300">截止 {task.deadline || '不限'}</span>
            </>
          ) : (
            <>
              <span className="font-bold text-ink-900">{task.proposals}</span> 人已报价
              <span className="mt-0.5 block text-ink-300">{task.duration}</span>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}

export function TaskRow({ task }: { task: Task }) {
  const { currency } = useStore()
  const isJob = task.kind === 'job'
  const typeLabel = workTypeLabel(task)
  const salary = isJob ? splitSalary(task.salaryText) : null

  /* 右侧两行：上行「货币 / 计价单位」（小字），下行数字（大字）。
     货币符号从薪资原文里取（HK$ / $ / ¥），取不到就不硬造。 */
  const rawAmount = (salary?.amount ?? '面议').trim()
  const isBudgetJob = isJob && rawAmount.startsWith('预算')
  const jobSymbol = rawAmount.match(/^([A-Z]{0,3}\$|¥)/)?.[1] ?? ''
  const body = rawAmount.replace(/^([A-Z]{0,3}\$|¥)/, '').replace(/^预算\s*/, '').trim()

  const amount = isJob
    ? body
    : `${moneyBody(task.budgetMin, currency)} – ${moneyBody(task.budgetMax, currency)}`

  const caption = isJob
    ? salary?.unit
      ? `${jobSymbol}/${salary.unit}`
      : isBudgetJob
        ? '项目预算'
        : workTypeLabel(task)
    : `${SYMBOLS[currency]}/${task.budgetType === 'hourly' ? '小时' : '总价'}`

  const meta = isJob
    ? [task.employerName, task.city, categoryName(task.categoryId)].filter(Boolean).join(' · ')
    : [task.duration, timeAgo(task.postedAt), `${task.proposals} 人报价`].join(' · ')

  return (
    <Link to={workHref(task)} className="group block">
      {/* 左右结构：左侧信息纵排，右侧薪资靠上对齐，卡片自带边框——移动端也不折行 */}
      <div className="flex items-start gap-2.5 rounded-[12px] border border-line bg-white px-3 py-3.5 transition-all hover:border-brand-200 hover:shadow-[0_10px_26px_-20px_rgba(2,42,103,0.32)] sm:gap-4 sm:px-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-[14px] font-bold leading-6 text-ink-900 transition-colors group-hover:text-brand-500 sm:text-[14.5px]">
              {task.title}
            </h3>
            <span
              className={cn(
                'shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold leading-none',
                isJob ? 'hidden sm:inline-flex' : 'inline-flex',
                isJob
                  ? task.employmentType === 'full'
                    ? 'bg-ink-900 text-white'
                    : 'bg-brand-50 text-brand-500'
                  : 'bg-canvas text-ink-500',
              )}
            >
              {isJob ? workTypeLabel(task) : '外包'}
            </span>
          </div>

          <p className="mt-1 truncate text-[11.5px] text-ink-400">
            {task.urgent && <span className="font-semibold text-warn">急单 · </span>}
            {isJob && (
              <span className="font-semibold text-ink-500 sm:hidden">{typeLabel} · </span>
            )}
            {meta}
          </p>

          {task.skills.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {task.skills.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="rounded-[4px] bg-canvas px-1.5 py-[3px] text-[10.5px] font-medium text-ink-500"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end text-right">
          <span className="whitespace-nowrap text-[10px] font-medium leading-4 tracking-wide text-ink-300 sm:text-[10.5px]">
            {caption}
          </span>
          <span className="whitespace-nowrap text-[15px] font-extrabold leading-6 tracking-tight text-flame-600 tabular-nums sm:text-[17px]">
            {amount}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function SellerCard({ seller }: { seller: Seller }) {
  return (
    <Card hover className="group relative p-5">
      {/* 整卡点击热区：透明覆盖层，避免在卡片内嵌多个可点元素 */}
      <Link
        to={`/u/${seller.username}`}
        aria-label={`查看 ${seller.name} 的主页`}
        className="absolute inset-0 z-10 rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      />
      <div className="flex items-start gap-3.5">
        <Portrait name={seller.name} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[14.5px] font-bold text-ink-900 transition-colors group-hover:text-brand-700">
              {seller.name}
            </span>
            {seller.verified && <ShieldCheck size={14} className="shrink-0 text-brand-600" />}
          </div>
          <p className="mt-0.5 truncate text-[12px] text-ink-400">{seller.title}</p>
          <p className="mt-1 flex items-center gap-2 text-[11.5px] text-ink-300">
            <MapPin size={11} />
            {seller.country}
          </p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-3 divide-x divide-line rounded-[10px] border border-line bg-canvas/60 text-center">
        <div className="px-2 py-2">
          <p className="flex items-center justify-center gap-1 text-[13px] font-extrabold text-ink-900">
            <Star size={11} className="fill-[#F36D34] text-[#F36D34]" />
            {seller.rating.toFixed(1)}
          </p>
          <p className="text-[10.5px] text-ink-300">{num(seller.reviews)} 评价</p>
        </div>
        <div className="px-2 py-2">
          <p className="text-[13px] font-extrabold text-ink-900">{seller.completed}</p>
          <p className="text-[10.5px] text-ink-300">完成订单</p>
        </div>
        <div className="px-2 py-2">
          <p className="text-[13px] font-extrabold text-ink-900">{seller.responseHours}h</p>
          <p className="text-[10.5px] text-ink-300">响应时间</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {seller.skills.slice(0, 3).map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>
    </Card>
  )
}
