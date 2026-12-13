import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { events } from '../lib/mock'
import { ChannelTitle, EmptyState } from '../components/ui/primitives'
import { EventCard } from '../components/shared/cards'
import { cn } from '../lib/utils'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'open', label: '报名中' },
  { id: 'closed', label: '报名已结束' },
] as const

type FilterId = (typeof filters)[number]['id']

export function Events() {
  const [filter, setFilter] = useState<FilterId>('all')

  const list = useMemo(() => {
    const open = events
      .filter((e) => e.status === 'open')
      .sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt))
    const closed = events
      .filter((e) => e.status !== 'open')
      .sort((a, b) => +new Date(b.startAt) - +new Date(a.startAt))
    const sorted = [...open, ...closed]
    if (filter === 'open') return sorted.filter((e) => e.status === 'open')
    if (filter === 'closed') return sorted.filter((e) => e.status !== 'open')
    return sorted
  }, [filter])

  return (
    <div className="bg-canvas/30">
      {/* 页头：与匠人库、服务市场保持同一句式（白色带 + 小号大写 eyebrow） */}
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelTitle
            eyebrow="Event"
            title="参加活动"
            desc="线下沙龙、线上工作坊与行业分享会。OPFree 把匠人和用工方放到同一个场子里见面聊，比在聊天框里猜任务单快得多。"
          />
        </div>
      </div>

      <div className="wrap py-8">
        {/* 筛选：左胶囊三档，右侧场次计数 */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                  filter === f.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-[12.5px] text-ink-400">共 {list.length} 场活动</p>
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={20} />}
            title="这个分类下暂时没有活动"
            desc="换个筛选看看，或者等下一期排期上线。"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {list.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
